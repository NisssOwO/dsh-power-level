import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { isIgnoredNode, StreamingCadenceGate } from "../src/dsh/ai-observer.js";
import { isTypingKeydown, hasEditableText } from "../src/dsh/human-observer.js";
import { classifySessionState, SessionGate } from "../src/dsh/session-gate.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("isTypingKeydown accepts IME Process keys and regular typing while ignoring modifiers/shortcuts", () => {
  assert.equal(isTypingKeydown({ key: "a" }), true);
  assert.equal(isTypingKeydown({ key: "Process", keyCode: 229, isComposing: true }), true);
  assert.equal(isTypingKeydown({ key: "Backspace" }), true);
  assert.equal(isTypingKeydown({ key: "Shift" }), false);
  assert.equal(isTypingKeydown({ key: "c", ctrlKey: true }), false);
});

test("isIgnoredNode skips inputs, chrome, HUD, and canvas nodes", () => {
  assert.equal(isIgnoredNode({ nodeType: 1, tagName: "TEXTAREA", parentNode: null }), true);
  assert.equal(isIgnoredNode({ nodeType: 1, tagName: "NAV", parentNode: null }), true);
  assert.equal(isIgnoredNode({ nodeType: 1, tagName: "ASIDE", parentNode: null }), true);
  assert.equal(isIgnoredNode({ nodeType: 1, tagName: "BUTTON", parentNode: null }), true);
  assert.equal(isIgnoredNode({ nodeType: 1, tagName: "DIV", dataset: { powerLevelHud: "true" }, parentNode: null }), true);
  assert.equal(isIgnoredNode({ nodeType: 1, tagName: "DIV", dataset: { powerLevelInternal: "true" }, parentNode: null }), true);
  assert.equal(isIgnoredNode({ nodeType: 1, tagName: "P", dataset: {}, getAttribute: () => null, parentNode: null }), false);
  assert.equal(hasEditableText({ value: "" }), false);
  assert.equal(hasEditableText({ value: "hi" }), true);
  assert.equal(hasEditableText({ textContent: "   " }), false);
  assert.equal(hasEditableText({ textContent: "你好" }), true);
});

test("StreamingCadenceGate blocks one-shot text loads and releases buffered chars once confirmed", () => {
  const gate = new StreamingCadenceGate({ requiredFrames: 3, windowMs: 650, minGapMs: 20, idleResetMs: 900 });

  // One-shot history / UI render (1 or 2 frames) must NOT trigger cb
  assert.equal(gate.consume(45, 1000), 0);
  assert.equal(gate.consume(30, 1060), 0);

  // Sustained 3rd frame confirms genuine streaming and releases buffered 45 + 30 + 18 = 93 chars
  assert.equal(gate.consume(18, 1120), 93);
  assert.equal(gate.consume(14, 1170), 14);

  // Idle gap resets back to closed
  assert.equal(gate.consume(25, 2500), 0);

  // Huge jump resets immediately
  assert.equal(gate.consume(300, 2550), 0);
});

test("SessionGate blocks idle sessions and notifies on session switch", () => {
  assert.equal(classifySessionState({ status: "idle" }), "idle");
  assert.equal(classifySessionState({ status: "streaming" }), "active");
  assert.equal(classifySessionState({ isRunning: true }), "active");
  assert.equal(classifySessionState({ isRunning: false }), "idle");

  let switchedTo = "";
  let currentId = "sess-1";
  let currentStatus = "idle";
  let sub = null;

  const gate = new SessionGate({
    onSessionSwitch(id) {
      switchedTo = id;
    },
  });

  gate.bind({
    uiWorkspace: {
      selection: {
        getSnapshot: () => ({ sessionId: currentId }),
        subscribe: (fn) => {
          sub = fn;
          return () => {};
        },
      },
    },
    sessions: {
      list: {
        getSnapshot: () => ({
          current: currentId,
          byId: { [currentId]: { status: currentStatus } },
        }),
        subscribe: () => () => {},
      },
    },
  });

  assert.equal(gate.allowsAiStreaming(), false);

  currentStatus = "running";
  assert.equal(gate.allowsAiStreaming(), true);

  currentId = "sess-2";
  sub();
  assert.equal(switchedTo, "sess-2");
  gate.unbind();
});

test("built client.js loads via window.__ModuleLoader__ and cleans up on dispose", async () => {
  const code = await fs.readFile(path.join(root, "client.js"), "utf8");
  let loaded = null;
  const fakeReact = {
    createElement: (...args) => ({ $$args: args }),
    useState: (init) => [typeof init === "function" ? init() : init, () => {}],
    useEffect: () => {},
  };

  const sandbox = {
    window: {
      __ModuleLoader__: {
        load(spec) {
          loaded = spec;
        },
      },
      addEventListener() {},
      removeEventListener() {},
    },
    console,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
  };
  vm.runInNewContext(code, sandbox);

  assert.ok(loaded, "expected window.__ModuleLoader__.load to be called");
  assert.equal(loaded.id, "dsh-power-level");

  const mod = loaded.factory((id) => {
    if (id === "react") return fakeReact;
    throw new Error(`unexpected require: ${id}`);
  });
  assert.equal(mod.name, "dsh-power-level");
  assert.equal(typeof mod.apply, "function");

  const cleanups = [];
  const registeredSlots = [];
  const fakeCtx = {
    effect(fn) {
      const cleanup = fn();
      if (typeof cleanup === "function") cleanups.push(cleanup);
    },
    slots: {
      inject(_name, fn) {
        fn();
      },
      register(meta) {
        registeredSlots.push(meta.name);
      },
    },
  };

  mod.apply(fakeCtx);
  try {
    assert.equal(cleanups.length, 1);
    assert.deepEqual(registeredSlots.sort(), [
      "conversation.input.right",
      "plugins.bundle.config",
      "plugins.row.config",
    ]);
  } finally {
    // Dispose should always clean up timers and not throw
    for (const fn of cleanups) {
      assert.doesNotThrow(() => fn());
    }
  }
});
