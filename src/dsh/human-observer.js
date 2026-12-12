/**
 * Observes human typing via capture-phase keydown (matching Colab / activate-power-mode).
 * Fixes caret position drift:
 * - For Backspace/Delete: samples caret synchronously (right on the deleted char).
 * - For typing / IME insertion: defers caret measurement to requestAnimationFrame so the browser
 *   has already inserted the char / updated selection & wrapping.
 * - Uses exact `el.clientWidth` mirror layout for <textarea>/<input> and 1-char lookback Range
 *   for contenteditable (avoiding Chromium's (0,0) collapsed-range bug at line/node ends).
 */

const IGNORED_KEYS = new Set([
  "Shift",
  "Control",
  "Alt",
  "Meta",
  "CapsLock",
  "NumLock",
  "ScrollLock",
  "Escape",
  "Tab",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "Home",
  "End",
  "PageUp",
  "PageDown",
  "Insert",
  "ContextMenu",
  "AudioVolumeUp",
  "AudioVolumeDown",
  "AudioVolumeMute",
]);

const MIRROR_STYLE_PROPS = [
  "fontFamily",
  "fontSize",
  "fontWeight",
  "fontStyle",
  "fontVariant",
  "letterSpacing",
  "lineHeight",
  "textTransform",
  "textIndent",
  "wordSpacing",
  "tabSize",
  "paddingTop",
  "paddingRight",
  "paddingBottom",
  "paddingLeft",
  "overflowWrap",
  "wordWrap",
  "wordBreak",
];

/**
 * Determine whether a keydown event represents an active typing keystroke.
 * @param {{ key?: string, ctrlKey?: boolean, altKey?: boolean, metaKey?: boolean, isComposing?: boolean, keyCode?: number }} ev
 */
export function isTypingKeydown(ev) {
  if (!ev) return false;
  const key = ev.key || "";
  if (IGNORED_KEYS.has(key)) return false;
  if (/^F\d{1,2}$/.test(key)) return false;
  if ((ev.ctrlKey || ev.altKey || ev.metaKey) && key !== "Process" && ev.keyCode !== 229) {
    return false;
  }
  return true;
}

/**
 * Resolve editable HTMLElement from event target / composedPath.
 * @param {Event} ev
 * @returns {HTMLElement | null}
 */
function resolveEditableElement(ev) {
  const path = typeof ev.composedPath === "function" ? ev.composedPath() : [ev.target];
  for (const item of path) {
    if (!(item instanceof HTMLElement)) continue;
    if (item.closest && item.closest("[data-power-level-hud]")) return null;
    if (item instanceof HTMLTextAreaElement) return item;
    if (item instanceof HTMLInputElement) {
      const t = (item.type || "text").toLowerCase();
      if (["text", "search", "url", "email", "tel", "number"].includes(t)) return item;
      return null;
    }
    if (item.isContentEditable || item.getAttribute("role") === "textbox") return item;
  }
  const active = typeof document !== "undefined" ? document.activeElement : null;
  if (active instanceof HTMLElement) {
    if (active.closest && active.closest("[data-power-level-hud]")) return null;
    if (active instanceof HTMLTextAreaElement || active.isContentEditable) return active;
    if (active instanceof HTMLInputElement) {
      const t = (active.type || "text").toLowerCase();
      if (["text", "search", "url", "email", "tel", "number"].includes(t)) return active;
    }
  }
  return null;
}

/** Reusable off-screen mirror marked internal so AiStreamObserver always ignores it. */
let sharedMirror = null;

function getSharedMirror() {
  if (typeof document === "undefined" || !document.body) return null;
  if (!sharedMirror || !sharedMirror.isConnected) {
    const div = document.createElement("div");
    div.dataset.powerLevelInternal = "true";
    div.style.position = "fixed";
    div.style.left = "-9999px";
    div.style.top = "0";
    div.style.visibility = "hidden";
    div.style.pointerEvents = "none";
    div.style.boxSizing = "border-box";
    div.style.border = "0";
    div.style.margin = "0";
    div.style.overflow = "hidden";
    document.body.appendChild(div);
    sharedMirror = div;
  }
  return sharedMirror;
}

function removeSharedMirror() {
  if (sharedMirror && sharedMirror.parentNode) {
    sharedMirror.parentNode.removeChild(sharedMirror);
  }
  sharedMirror = null;
}

/**
 * Check whether an editable element currently contains any text.
 * @param {HTMLElement} el
 */
export function hasEditableText(el) {
  if (!el) return false;
  if (typeof HTMLTextAreaElement !== "undefined" && el instanceof HTMLTextAreaElement) {
    return el.value.length > 0;
  }
  if (typeof HTMLInputElement !== "undefined" && el instanceof HTMLInputElement) {
    return el.value.length > 0;
  }
  if (typeof el.value === "string") {
    return el.value.length > 0;
  }
  return (el.textContent || "").trim().length > 0;
}

/**
 * Compute exact viewport caret coordinates for <textarea> or <input>.
 * Uses el.clientWidth + offsetLeft/offsetTop inside a reusable borderless border-box mirror.
 * @param {HTMLTextAreaElement | HTMLInputElement} el
 */
function getInputCaretCoords(el) {
  const rect = el.getBoundingClientRect();
  try {
    const mirror = getSharedMirror();
    if (!mirror) return { x: rect.left + 16, y: rect.top + 18 };

    const pos = el.selectionEnd ?? el.value.length;
    const style = window.getComputedStyle(el);
    const borderLeft = parseFloat(style.borderLeftWidth) || 0;
    const borderTop = parseFloat(style.borderTopWidth) || 0;

    mirror.style.width = `${el.clientWidth}px`;
    mirror.style.whiteSpace = el.tagName === "INPUT" ? "pre" : "pre-wrap";

    for (const prop of MIRROR_STYLE_PROPS) {
      mirror.style[prop] = style[prop];
    }

    const beforeText = el.value.slice(0, pos);
    mirror.textContent = beforeText;

    const marker = document.createElement("span");
    marker.textContent = "\u200b";
    mirror.appendChild(marker);

    const markerLeft = marker.offsetLeft;
    const markerTop = marker.offsetTop;
    const markerHeight = marker.offsetHeight || parseFloat(style.lineHeight) || parseFloat(style.fontSize) || 16;

    const x = Math.max(rect.left + 4, Math.min(rect.right - 4, rect.left + borderLeft + markerLeft - el.scrollLeft));
    const y = Math.max(
      rect.top + 4,
      Math.min(rect.bottom - 4, rect.top + borderTop + markerTop - el.scrollTop + markerHeight * 0.5),
    );
    return { x, y };
  } catch {
    return { x: rect.left + 16, y: rect.top + 18 };
  }
}

/**
 * Find the last non-empty text node inside a DOM subtree.
 * @param {Node | null} node
 * @returns {Text | null}
 */
function findLastTextNode(node) {
  if (!node) return null;
  if (node.nodeType === 3) {
    return node.nodeValue && node.nodeValue.length > 0 ? /** @type {Text} */ (node) : null;
  }
  const kids = node.childNodes;
  if (!kids || kids.length === 0) return null;
  for (let i = kids.length - 1; i >= 0; i--) {
    const found = findLastTextNode(kids[i]);
    if (found) return found;
  }
  return null;
}

/**
 * Measure a non-zero rect from a DOM Range.
 * @param {Range} range
 */
function readValidRect(range) {
  const rects = range.getClientRects();
  if (rects && rects.length > 0) {
    for (let i = rects.length - 1; i >= 0; i--) {
      const r = rects[i];
      if (r && (r.left > 0 || r.top > 0) && (r.height > 0 || r.width > 0)) {
        return r;
      }
    }
  }
  const b = range.getBoundingClientRect();
  if (b && (b.left > 0 || b.top > 0) && (b.height > 0 || b.width > 0)) {
    return b;
  }
  return null;
}

/**
 * Compute exact viewport caret coordinates for contenteditable editors (ProseMirror/TipTap/Lexical/etc.).
 * Handles Chromium's (0,0) collapsed-range quirk at line/node boundaries via 1-char lookback.
 * @param {HTMLElement} el
 */
function getContentEditableCaretCoords(el) {
  try {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      const range = sel.getRangeAt(0).cloneRange();
      range.collapse(false);

      // 1. Direct collapsed caret rect
      const direct = readValidRect(range);
      if (direct) {
        return { x: direct.right || direct.left, y: direct.top + (direct.height || 16) * 0.5 };
      }

      // 2. Look back 1 char inside the current text node (never returns 0,0 in Chromium)
      const container = range.startContainer;
      const offset = range.startOffset;
      if (container && container.nodeType === 3 && offset > 0) {
        const prevRange = document.createRange();
        prevRange.setStart(container, offset - 1);
        prevRange.setEnd(container, offset);
        const r = readValidRect(prevRange);
        if (r) {
          return { x: r.right, y: r.top + (r.height || 16) * 0.5 };
        }
      }

      // 3. Container is an element (e.g. <p> or <div>): measure end of preceding child text node
      if (container && container.nodeType === 1) {
        const elem = /** @type {HTMLElement} */ (container);
        const prevChild = offset > 0 ? elem.childNodes[offset - 1] : null;
        const lastText = findLastTextNode(prevChild) || findLastTextNode(elem);
        if (lastText && lastText.nodeValue && lastText.nodeValue.length > 0) {
          const len = lastText.nodeValue.length;
          const tailRange = document.createRange();
          tailRange.setStart(lastText, len - 1);
          tailRange.setEnd(lastText, len);
          const r = readValidRect(tailRange);
          if (r) {
            return { x: r.right, y: r.top + (r.height || 16) * 0.5 };
          }
        }
        // Empty paragraph / fresh line: use block left padding + line center
        const elemRect = elem.getBoundingClientRect();
        if (elemRect && elemRect.height > 0) {
          const cs = window.getComputedStyle(elem);
          const padLeft = parseFloat(cs.paddingLeft) || 0;
          return { x: elemRect.left + padLeft + 2, y: elemRect.top + elemRect.height * 0.5 };
        }
      }
    }
  } catch {
    // fallback below
  }
  const rect = el.getBoundingClientRect();
  const cs = typeof window !== "undefined" ? window.getComputedStyle(el) : null;
  const padLeft = cs ? parseFloat(cs.paddingLeft) || 12 : 12;
  return { x: rect.left + padLeft + 4, y: rect.top + Math.min(rect.height * 0.5, 22) };
}

export class HumanInputObserver {
  /**
   * @param {(payload: { chars: number, sampleText: string, x?: number, y?: number, floorY?: number }) => void} onInput
   */
  constructor(onInput) {
    this.onInput = onInput;
    this.started = false;
    this.lastKeydownAt = 0;

    this._onKeyDown = (ev) => {
      if (!isTypingKeydown(ev)) return;
      const el = resolveEditableElement(ev);
      if (!el) return;
      this.lastKeydownAt = Date.now();
      const sample = ev.key && ev.key.length === 1 ? ev.key : "a";

      // Backspace/Delete: ignore when input is already empty; otherwise sample immediately before deletion
      if (ev.key === "Backspace" || ev.key === "Delete") {
        if (!hasEditableText(el)) return;
        this._emitForElement(el, 1, sample);
        return;
      }

      // Plain Enter (chat send): sample synchronously before composer clears, skip if empty
      if (ev.key === "Enter" && !ev.shiftKey) {
        if (!hasEditableText(el)) return;
        this._emitForElement(el, 1, "\n");
        return;
      }

      // Typing / Shift+Enter / IME: wait one animation frame so Chromium commits the new char & advances the caret
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(() => {
          if (!this.started) return;
          this._emitForElement(el, 1, sample);
        });
      } else {
        this._emitForElement(el, 1, sample);
      }
    };

    // Fallback for touch/virtual keyboards or voice input where keydown didn't fire
    this._onInput = (ev) => {
      if (Date.now() - this.lastKeydownAt < 100) return;
      const inputType = ev.inputType || "";
      if (inputType === "insertFromPaste") return;
      const el = resolveEditableElement(ev);
      if (!el) return;
      const data = typeof ev.data === "string" ? ev.data : "";
      const chars = Math.min(12, Math.max(1, data.length || 1));
      this._emitForElement(el, chars, data || "a");
    };
  }

  /**
   * @param {HTMLElement} el
   * @param {number} chars
   * @param {string} sampleText
   */
  _emitForElement(el, chars, sampleText) {
    let coords = null;
    if (el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement) {
      coords = getInputCaretCoords(el);
    } else {
      coords = getContentEditableCaretCoords(el);
    }
    const elRect = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
    const floorY =
      elRect && typeof window !== "undefined"
        ? Math.min(window.innerHeight - 6, Math.max((coords?.y ?? elRect.top) + 38, elRect.bottom + 14))
        : undefined;

    this.onInput({
      chars,
      sampleText,
      x: coords?.x,
      y: coords?.y,
      floorY,
    });
  }

  start() {
    if (typeof window === "undefined" || this.started) return;
    this.started = true;
    window.addEventListener("keydown", this._onKeyDown, true);
    if (typeof document !== "undefined") {
      document.addEventListener("input", this._onInput, true);
    }
  }

  stop() {
    if (!this.started || typeof window === "undefined") return;
    this.started = false;
    window.removeEventListener("keydown", this._onKeyDown, true);
    if (typeof document !== "undefined") {
      document.removeEventListener("input", this._onInput, true);
    }
    removeSharedMirror();
  }
}
