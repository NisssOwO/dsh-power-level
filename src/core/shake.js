/**
 * Damped spring screen/container shake controller with user-tunable amplitude (0.5px ~ 6px).
 * Runs a snappy multi-step alternating oscillation instead of a stiff single shift.
 */

const SPRING_STEPS = [1.0, -0.68, 0.36, -0.16, 0];

export class ShakeController {
  /**
   * @param {{ getTarget?: () => HTMLElement | null, enabled?: boolean, maxPx?: number }} [options]
   */
  constructor(options = {}) {
    this.getTarget = options.getTarget || (() => (typeof document !== "undefined" ? document.body : null));
    this.enabled = options.enabled ?? true;
    this.maxPx = options.maxPx ?? 2.8;
    this.timerId = 0;
    this.lastShakeAt = 0;
    /** @type {HTMLElement | null} */
    this.activeTarget = null;
  }

  /**
   * @param {number} level
   * @param {number} [scale]
   */
  trigger(level, scale = 1) {
    if (!this.enabled || scale <= 0 || this.maxPx <= 0) return;
    const now = Date.now();
    if (now - this.lastShakeAt < 45) return;
    this.lastShakeAt = now;

    const el = this.getTarget();
    if (!el) return;

    const factor = 0.62 + Math.min(4, Math.max(0, level)) * 0.12;
    const amp = Math.min(this.maxPx, this.maxPx * factor * scale);
    const angle = Math.random() * Math.PI * 2;
    const baseDx = Math.cos(angle) * amp;
    const baseDy = Math.sin(angle) * amp;

    if (this.activeTarget && this.activeTarget !== el) {
      this.activeTarget.style.transform = "";
    }
    this.activeTarget = el;
    if (this.timerId) clearTimeout(this.timerId);

    let stepIdx = 0;
    const runStep = () => {
      if (!this.activeTarget) return;
      const mult = SPRING_STEPS[stepIdx++];
      if (mult === 0 || mult === undefined) {
        this.reset();
        return;
      }
      const dx = (baseDx * mult).toFixed(2);
      const dy = (baseDy * mult).toFixed(2);
      this.activeTarget.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      this.timerId = setTimeout(runStep, 26);
    };
    runStep();
  }

  reset() {
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = 0;
    }
    if (this.activeTarget) {
      this.activeTarget.style.transform = "";
      this.activeTarget = null;
    }
  }

  destroy() {
    this.reset();
  }
}
