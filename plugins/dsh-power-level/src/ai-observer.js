/**
 * Observes incremental AI streaming text mutations in the DSH chat DOM.
 * Uses a 3-layer gate so loading history, switching sessions, or UI chrome refreshes
 * NEVER trigger false AI combo (cb):
 *   1. Native DSH SessionGate (blocks when session is idle; mutes on sessionId change).
 *   2. Multi-frame streaming cadence gate (requires sustained multi-frame deltas, not one-shot renders).
 *   3. Strict DOM scope filtering (ignores nav/aside/header/buttons/menus/inputs/HUD).
 */

const IGNORED_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "NOSCRIPT",
  "SVG",
  "TEXTAREA",
  "INPUT",
  "SELECT",
  "OPTION",
  "CANVAS",
  "NAV",
  "ASIDE",
  "HEADER",
  "FOOTER",
  "BUTTON",
  "LABEL",
  "DIALOG",
  "MENU",
]);

const IGNORED_ROLES = new Set([
  "textbox",
  "dialog",
  "alertdialog",
  "menu",
  "menubar",
  "menuitem",
  "listbox",
  "option",
  "navigation",
  "banner",
  "complementary",
  "tablist",
  "tab",
  "toolbar",
  "tooltip",
  "status",
  "alert",
  "button",
]);

const HISTORY_JUMP_THRESHOLD = 240;
const NAV_GRACE_MS = 900;

/**
 * Sustained multi-frame cadence gate.
 * One-shot text loads (1~2 renders) are silently absorbed; only continuous
 * multi-frame token streaming (>= requiredFrames within windowMs) opens the gate.
 */
export class StreamingCadenceGate {
  /**
   * @param {{ requiredFrames?: number, windowMs?: number, minGapMs?: number, idleResetMs?: number }} [options]
   */
  constructor(options = {}) {
    this.requiredFrames = options.requiredFrames ?? 3;
    this.windowMs = options.windowMs ?? 650;
    this.minGapMs = options.minGapMs ?? 20;
    this.idleResetMs = options.idleResetMs ?? 900;
    this.reset();
  }

  reset() {
    this.streaming = false;
    this.frameTimestamps = [];
    this.bufferedChars = 0;
    this.lastAcceptedAt = 0;
  }

  /**
   * Feed one animation-frame text delta.
   * Buffers candidate chars on frames 1..N-1 and releases the combined total once confirmed,
   * returning 0 while blocked or > 0 when sustained streaming is confirmed.
   * @param {number} chars
   * @param {number} [now]
   * @returns {number}
   */
  consume(chars, now = Date.now()) {
    if (!Number.isFinite(chars) || chars <= 0 || chars >= HISTORY_JUMP_THRESHOLD) {
      if (chars >= HISTORY_JUMP_THRESHOLD) this.reset();
      return 0;
    }

    if (this.lastAcceptedAt > 0 && now - this.lastAcceptedAt > this.idleResetMs) {
      this.reset();
    }

    if (this.streaming) {
      this.lastAcceptedAt = now;
      return chars;
    }

    const lastTs = this.frameTimestamps[this.frameTimestamps.length - 1] || 0;
    if (lastTs > 0 && now - lastTs < this.minGapMs) {
      return 0;
    }

    this.frameTimestamps.push(now);
    this.bufferedChars += chars;
    const cutoff = now - this.windowMs;
    while (this.frameTimestamps.length > 0 && this.frameTimestamps[0] < cutoff) {
      this.frameTimestamps.shift();
    }

    this.lastAcceptedAt = now;
    if (this.frameTimestamps.length >= this.requiredFrames) {
      this.streaming = true;
      const total = this.bufferedChars;
      this.bufferedChars = 0;
      return total;
    }
    return 0;
  }

  /**
   * Boolean wrapper around consume().
   * @param {number} chars
   * @param {number} [now]
   */
  accept(chars, now = Date.now()) {
    return this.consume(chars, now) > 0;
  }
}

/**
 * @param {Node | null} node
 */
export function isIgnoredNode(node) {
  let cur = node;
  while (cur) {
    if (cur.nodeType === 1) {
      const el = /** @type {HTMLElement} */ (cur);
      if (IGNORED_TAGS.has(el.tagName)) return true;
      if (el.isContentEditable) return true;
      if (
        el.dataset &&
        (el.dataset.powerLevelHud ||
          el.dataset.powerLevelCanvas ||
          el.dataset.powerLevelSettings ||
          el.dataset.powerLevelInternal)
      ) {
        return true;
      }
      const role = el.getAttribute && el.getAttribute("role");
      if (role && IGNORED_ROLES.has(role)) return true;
    }
    cur = cur.parentNode;
  }
  return false;
}

/**
 * Find the last non-empty text node inside a subtree.
 * @param {Node} root
 * @returns {Text | null}
 */
function findLastTextNode(root) {
  if (!root) return null;
  if (root.nodeType === 3) {
    return root.nodeValue && root.nodeValue.trim().length > 0 ? /** @type {Text} */ (root) : null;
  }
  const children = root.childNodes;
  if (!children || children.length === 0) return null;
  for (let i = children.length - 1; i >= 0; i--) {
    const found = findLastTextNode(children[i]);
    if (found) return found;
  }
  return null;
}

/**
 * Compute viewport coordinates of the last character in a text node.
 * @param {Text | null} textNode
 * @returns {{ x: number, y: number } | null}
 */
function getEndRect(textNode) {
  if (!textNode || typeof document === "undefined" || !textNode.nodeValue) return null;
  const len = textNode.nodeValue.length;
  if (len === 0) return null;
  try {
    const range = document.createRange();
    range.setStart(textNode, Math.max(0, len - 1));
    range.setEnd(textNode, len);
    const rect = range.getBoundingClientRect();
    if (
      rect &&
      rect.width >= 0 &&
      rect.height > 0 &&
      rect.right > 0 &&
      rect.bottom > 0 &&
      rect.top < window.innerHeight
    ) {
      return { x: rect.right, y: rect.top + rect.height * 0.5 };
    }
  } catch {
    // Fallback below
  }
  const parent = textNode.parentElement;
  if (parent) {
    const rect = parent.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0 && rect.top < window.innerHeight && rect.bottom > 0) {
      return { x: Math.min(rect.right, window.innerWidth - 40), y: rect.bottom - 10 };
    }
  }
  return null;
}

export class AiStreamObserver {
  /**
   * @param {(payload: { chars: number, sampleText: string, x?: number, y?: number }) => void} onDelta
   * @param {{ canStream?: () => boolean }} [options]
   */
  constructor(onDelta, options = {}) {
    this.onDelta = onDelta;
    this.canStream = options.canStream || (() => true);
    /** @type {MutationObserver | null} */
    this.observer = null;
    this.cadence = new StreamingCadenceGate();
    this.mutedUntil = 0;
    this.lastHref = typeof location !== "undefined" ? location.href : "";
    this.pendingChars = 0;
    this.pendingSample = "";
    /** @type {Text | null} */
    this.pendingNode = null;
    this.rafId = 0;

    this._onNav = () => this.muteTemporarily(NAV_GRACE_MS);
  }

  muteTemporarily(ms = NAV_GRACE_MS) {
    this.mutedUntil = Math.max(this.mutedUntil, Date.now() + ms);
    this.pendingChars = 0;
    this.pendingSample = "";
    this.pendingNode = null;
    this.cadence.reset();
  }

  start() {
    if (typeof document === "undefined" || typeof MutationObserver === "undefined" || this.observer) return;
    this.muteTemporarily(1200); // Skip initial app & session hydration

    window.addEventListener("popstate", this._onNav);
    window.addEventListener("hashchange", this._onNav);

    this.observer = new MutationObserver((records) => {
      if (typeof location !== "undefined" && location.href !== this.lastHref) {
        this.lastHref = location.href;
        this.muteTemporarily(NAV_GRACE_MS);
        return;
      }
      if (Date.now() < this.mutedUntil) return;

      // Layer 1: native DSH session store gate
      if (!this.canStream()) {
        this.cadence.reset();
        return;
      }

      const mainEl = document.querySelector("main");
      let batchChars = 0;
      let batchSample = "";
      /** @type {Text | null} */
      let lastTextNode = null;

      for (let i = 0; i < records.length; i++) {
        const rec = records[i];
        const target = rec.target;
        if (mainEl && target && !mainEl.contains(target)) continue;

        if (rec.type === "characterData") {
          if (isIgnoredNode(target)) continue;
          const oldLen = rec.oldValue ? rec.oldValue.length : 0;
          const newVal = target.nodeValue || "";
          const delta = newVal.length - oldLen;
          if (delta > 0 && delta < HISTORY_JUMP_THRESHOLD) {
            batchChars += delta;
            batchSample += newVal.slice(oldLen, oldLen + 32);
            lastTextNode = /** @type {Text} */ (target);
          }
        } else if (rec.type === "childList" && rec.addedNodes.length > 0) {
          if (isIgnoredNode(target)) continue;
          // Many sibling elements inserted in a single mutation = list/history mount
          if (rec.addedNodes.length > 6) {
            this.muteTemporarily(500);
            return;
          }
          for (let j = 0; j < rec.addedNodes.length; j++) {
            const added = rec.addedNodes[j];
            if (isIgnoredNode(added)) continue;
            const text = added.textContent || "";
            const trimmedLen = text.trim().length;
            if (trimmedLen === 0) continue;
            if (trimmedLen >= HISTORY_JUMP_THRESHOLD) {
              this.muteTemporarily(500);
              return;
            }
            batchChars += trimmedLen;
            if (batchSample.length < 48) batchSample += text.slice(0, 32);
            const tn = findLastTextNode(added);
            if (tn) lastTextNode = tn;
          }
        }
      }

      if (batchChars <= 0 || batchChars >= HISTORY_JUMP_THRESHOLD) return;

      this.pendingChars += batchChars;
      if (this.pendingSample.length < 64) this.pendingSample += batchSample;
      if (lastTextNode) this.pendingNode = lastTextNode;

      if (!this.rafId) {
        this.rafId = requestAnimationFrame(() => {
          this.rafId = 0;
          if (this.pendingChars <= 0) return;
          const chars = this.pendingChars;
          const sampleText = this.pendingSample;
          const coords = getEndRect(this.pendingNode);
          this.pendingChars = 0;
          this.pendingSample = "";
          this.pendingNode = null;

          // Layer 1 re-check + Layer 2 sustained multi-frame cadence gate (releasing buffered opener chars)
          if (!this.canStream()) {
            this.cadence.reset();
            return;
          }
          const acceptedChars = this.cadence.consume(chars, Date.now());
          if (acceptedChars <= 0) {
            return;
          }

          this.onDelta({
            chars: acceptedChars,
            sampleText,
            x: coords?.x,
            y: coords?.y,
          });
        });
      }
    });

    this.observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      characterDataOldValue: true,
    });
  }

  stop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
    this.cadence.reset();
    if (typeof window !== "undefined") {
      window.removeEventListener("popstate", this._onNav);
      window.removeEventListener("hashchange", this._onNav);
    }
  }
}
