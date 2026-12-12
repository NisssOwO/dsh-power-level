/**
 * Pure WebAudio lightweight sound synthesizer (zero external audio files).
 * Disabled by default; supports tunable volume.
 */

export class SoundSynth {
  /**
   * @param {{ enabled?: boolean, volume?: number }} [options]
   */
  constructor(options = {}) {
    this.enabled = options.enabled ?? false;
    this.volume = options.volume ?? 0.08;
    /** @type {AudioContext | null} */
    this.ctx = null;
    this.lastTickAt = 0;
  }

  _ensureContext() {
    if (typeof window === "undefined") return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!this.ctx) {
      this.ctx = new Ctx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /**
   * @param {"ai" | "human"} mode
   * @param {number} level
   */
  playTick(mode, level) {
    if (!this.enabled || this.volume <= 0) return;
    const now = Date.now();
    const minGap = mode === "ai" ? 75 : 40;
    if (now - this.lastTickAt < minGap) return;
    this.lastTickAt = now;

    const ctx = this._ensureContext();
    if (!ctx) return;

    try {
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = mode === "ai" ? "sine" : "triangle";
      const baseFreq = mode === "ai" ? 520 + level * 70 : 320 + level * 50;
      osc.frequency.setValueAtTime(baseFreq, t);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.15, t + 0.032);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(this.volume * 0.6, t + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.048);
    } catch {
      // Ignore autoplay restriction errors
    }
  }

  /**
   * @param {"ai" | "human"} mode
   * @param {number} level
   */
  playLevelUp(mode, level) {
    if (!this.enabled || this.volume <= 0) return;
    const ctx = this._ensureContext();
    if (!ctx) return;

    try {
      const t = ctx.currentTime;
      const root = mode === "ai" ? 587.33 : 440;
      const notes = [root * (1 + level * 0.08), root * (1.25 + level * 0.1)];

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = t + idx * 0.055;

        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(this.volume, start + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.15);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.16);
      });
    } catch {
      // Ignore autoplay errors
    }
  }

  destroy() {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
