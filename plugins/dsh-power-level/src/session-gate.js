/**
 * Bridges DSH Cordis session/workspace stores to gate AI streaming detection.
 * - Detects session switches immediately (even when URL does not change).
 * - Reads active session running/streaming state when exposed by the host store.
 */

const ACTIVE_STATUS_RE = /^(running|streaming|generating|thinking|working|busy|pending|in[_-]?progress|responding|active|executing)$/i;
const IDLE_STATUS_RE = /^(idle|ready|completed|complete|stopped|done|finished|error|failed|aborted|cancelled|canceled|paused|waiting)$/i;

/**
 * Inspect a DSH session object and return "active" | "idle" | "unknown".
 * @param {any} sess
 * @returns {"active" | "idle" | "unknown"}
 */
export function classifySessionState(sess) {
  if (!sess || typeof sess !== "object") return "unknown";

  const containers = [sess, sess.projectionValues, sess.state, sess.statusInfo].filter(
    (c) => c && typeof c === "object",
  );

  for (const obj of containers) {
    if (obj.isStreaming === true || obj.streaming === true || obj.isGenerating === true || obj.generating === true || obj.isRunning === true || obj.running === true || obj.busy === true) {
      return "active";
    }
  }

  for (const obj of containers) {
    for (const key of ["status", "phase", "runState", "turnState", "state"]) {
      const val = obj[key];
      if (typeof val !== "string" || !val.trim()) continue;
      const trimmed = val.trim();
      if (ACTIVE_STATUS_RE.test(trimmed)) return "active";
      if (IDLE_STATUS_RE.test(trimmed)) return "idle";
    }
  }

  for (const obj of containers) {
    if (
      obj.isStreaming === false ||
      obj.streaming === false ||
      obj.isRunning === false ||
      obj.running === false ||
      obj.isGenerating === false
    ) {
      return "idle";
    }
  }

  return "unknown";
}

export class SessionGate {
  /**
   * @param {{ onSessionSwitch?: (sessionId: string) => void }} [options]
   */
  constructor(options = {}) {
    this.onSessionSwitch = options.onSessionSwitch || (() => {});
    /** @type {any} */
    this.host = null;
    this.lastSessionId = "";
    /** @type {"active" | "idle" | "unknown"} */
    this.state = "unknown";
    /** @type {Array<() => void>} */
    this.unsubs = [];
  }

  /**
   * Attach to DSH Cordis host context containing `sessions` and `uiWorkspace`.
   * @param {any} host
   */
  bind(host) {
    this.unbind();
    this.host = host;

    const refresh = () => this.refresh();
    const stores = [host?.uiWorkspace?.selection, host?.sessions?.list];
    for (const store of stores) {
      if (store && typeof store.subscribe === "function") {
        const unsub = store.subscribe(refresh);
        if (typeof unsub === "function") this.unsubs.push(unsub);
      }
    }
    this.refresh();
  }

  refresh() {
    if (!this.host) return;
    try {
      const selection = this.host.uiWorkspace?.selection?.getSnapshot?.();
      const list = this.host.sessions?.list?.getSnapshot?.();
      const sessionId = String(selection?.sessionId || list?.current || "");

      if (sessionId && sessionId !== this.lastSessionId) {
        const hadPrev = this.lastSessionId !== "";
        this.lastSessionId = sessionId;
        if (hadPrev) {
          this.onSessionSwitch(sessionId);
        }
      }

      let sess = sessionId ? list?.byId?.[sessionId] : null;
      let classified = classifySessionState(sess);

      if (classified === "unknown" && sessionId && this.host.sessions) {
        try {
          const scope = this.host.sessions.scope?.(sessionId);
          const face = this.host.sessions.sessionOf?.(scope);
          const snap = face?.getSnapshot?.() ?? face;
          classified = classifySessionState(snap);
        } catch {
          // ignore
        }
      }

      this.state = classified;
    } catch {
      this.state = "unknown";
    }
  }

  /**
   * Returns false when the host explicitly reports the session is idle (not generating).
   */
  allowsAiStreaming() {
    this.refresh();
    return this.state !== "idle";
  }

  unbind() {
    for (const fn of this.unsubs) {
      try {
        fn();
      } catch {
        // ignore
      }
    }
    this.unsubs = [];
    this.host = null;
    this.state = "unknown";
  }
}
