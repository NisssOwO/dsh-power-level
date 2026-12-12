import * as React from "react";
import { PowerLevelEngine, resolveModeColors } from "@power-level/core";
import { AiStreamObserver } from "./ai-observer.js";
import { HumanInputObserver } from "./human-observer.js";
import { SessionGate } from "./session-gate.js";
import { PowerSettingsView } from "./settings-view.js";

const h = React.createElement;

export const name = "dsh-power-level";
export const inject = ["slots"];

/**
 * Resolve the primary chat container for gentle screen shake (avoid shaking fixed overlays if possible).
 */
function resolveShakeTarget() {
  if (typeof document === "undefined") return null;
  return (
    document.querySelector("main") ||
    document.querySelector("#root") ||
    document.body
  );
}

/**
 * Compute dynamic safe bounds inside the center chat canvas:
 * - Avoids DSH's left sidebar (uses main.left)
 * - Avoids DSH's right sidebar (uses main.right)
 * - Avoids top header bar (uses main.top)
 * - Avoids bottom composer card / send button (uses composer.top)
 */
function resolveSafeBounds() {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return { left: 16, right: 1000, top: 48, bottom: 600 };
  }
  const vw = window.innerWidth || 1280;
  const vh = window.innerHeight || 800;

  const main = document.querySelector("main");
  const mainRect = main ? main.getBoundingClientRect() : null;
  const hasMain = Boolean(mainRect && mainRect.width > 200 && mainRect.height > 140);

  const left = hasMain ? Math.max(8, mainRect.left) : 8;
  const right = hasMain ? Math.min(vw - 8, mainRect.right) : vw - 8;
  const top = hasMain ? Math.max(8, mainRect.top) : 48;

  const composer =
    (main && main.querySelector("[data-composer-card], [data-composer-seat]")) ||
    document.querySelector("[data-composer-card], [data-composer-seat]");
  const compRect = composer ? composer.getBoundingClientRect() : null;

  let bottom = hasMain ? Math.min(vh - 12, mainRect.bottom - 12) : vh - 20;
  if (compRect && compRect.height > 24 && compRect.top > top + 80) {
    bottom = Math.min(bottom, compRect.top);
  }

  return { left, right, top, bottom };
}

/**
 * Native DSH composer toolbar button (mounted in `conversation.input.right` slot).
 * Participates in DSH's native flex layout so it never blocks any UI controls.
 * @param {{ engine: PowerLevelEngine }} props
 */
function PowerTriggerButton({ engine }) {
  const btnRef = React.useRef(null);
  const [hover, setHover] = React.useState(false);
  const [cfg, setCfg] = React.useState(() => ({ ...engine.config }));

  React.useEffect(() => {
    return engine.subscribe((_snap, config) => {
      setCfg((prev) =>
        prev.enabled === config.enabled &&
        prev.preset === config.preset &&
        prev.colorPreset === config.colorPreset &&
        prev.aiColor === config.aiColor
          ? prev
          : { ...config },
      );
    });
  }, [engine]);

  const active = Boolean(cfg.enabled) && cfg.preset !== "off";
  const accent = resolveModeColors("ai", cfg).primary;

  return h(
    "button",
    {
      ref: btnRef,
      type: "button",
      "data-power-level-trigger": "true",
      title: "Power Level 威力等级设置",
      "aria-label": "Power Level 威力等级设置",
      onMouseEnter: () => setHover(true),
      onMouseLeave: () => setHover(false),
      onClick: (ev) => {
        ev.stopPropagation();
        engine.hud.toggleDrawer(btnRef.current);
      },
      style: {
        appearance: "none",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        height: "28px",
        padding: "0 7px",
        border: 0,
        borderRadius: "8px",
        background: hover ? "var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.14))" : "transparent",
        color: active ? accent : "var(--dsw-alias-label-secondary, currentColor)",
        opacity: active ? 0.95 : 0.55,
        cursor: "pointer",
        transition: "background 120ms ease, color 150ms ease, opacity 150ms ease",
      },
    },
    h(
      "svg",
      {
        width: 15,
        height: 15,
        viewBox: "0 0 24 24",
        fill: active ? "currentColor" : "none",
        stroke: "currentColor",
        strokeWidth: 1.9,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": true,
      },
      h("path", { d: "M13 2L4 14h6l-1 8 9-12h-6l1-8z" }),
    ),
  );
}

/**
 * Cordis client entry for DeepSeek Harness.
 * Cleanly mounts Canvas particles, click-through HUD, native toolbar trigger, AI & human observers,
 * and disposes everything on plugin disable.
 * @param {any} ctx
 */
export function apply(ctx) {
  const engine = new PowerLevelEngine({
    storageKey: "dsh-power-level:config:v3",
    getShakeTarget: resolveShakeTarget,
    getSafeBounds: resolveSafeBounds,
  });

  const sessionGate = new SessionGate({
    onSessionSwitch: () => {
      aiObserver.muteTemporarily(1000);
    },
  });

  const aiObserver = new AiStreamObserver(
    (delta) => {
      engine.emit({
        mode: "ai",
        chars: delta.chars,
        sampleText: delta.sampleText,
        x: delta.x,
        y: delta.y,
      });
    },
    {
      canStream: () => sessionGate.allowsAiStreaming(),
    },
  );

  const humanObserver = new HumanInputObserver((delta) => {
    engine.emit({
      mode: "human",
      chars: delta.chars,
      sampleText: delta.sampleText,
      x: delta.x,
      y: delta.y,
      floorY: delta.floorY,
    });
  });

  if (typeof ctx.inject === "function") {
    ctx.inject(["sessions", "uiWorkspace"], (host) => {
      host.effect(() => {
        sessionGate.bind(host);
        return () => sessionGate.unbind();
      }, "dsh-power-level session gate");
    });
  }

  ctx.effect(() => {
    engine.mount();
    aiObserver.start();
    humanObserver.start();
    return () => {
      humanObserver.stop();
      aiObserver.stop();
      sessionGate.unbind();
      engine.destroy();
    };
  }, "dsh-power-level runtime");

  function SettingsPanel(props) {
    return h(PowerSettingsView, { engine, view: props?.view });
  }

  function ToolbarTrigger() {
    return h(PowerTriggerButton, { engine });
  }

  if (ctx.slots && typeof ctx.slots.inject === "function") {
    ctx.slots.inject("conversation.input.right", () =>
      ctx.slots.register(
        {
          name: "conversation.input.right",
          id: `${name}-trigger`,
          order: 25,
        },
        ToolbarTrigger,
      ),
    );
    ctx.slots.inject("plugins.bundle.config", () =>
      ctx.slots.register(
        {
          name: "plugins.bundle.config",
          key: name,
        },
        SettingsPanel,
      ),
    );
    ctx.slots.inject("plugins.row.config", () =>
      ctx.slots.register(
        {
          name: "plugins.row.config",
          key: `${name}#${name}`,
        },
        SettingsPanel,
      ),
    );
  }
}
