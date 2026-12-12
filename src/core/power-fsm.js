import { Speedometer } from "./speedometer.js";
import { resolveModeColors } from "./colors.js";

/**
 * Dual-mode Colab Power Level finite state machine.
 * - "off": disabled
 * - "some": Colab "Some Power" -> sparks start only after combo >= someThreshold (default 20), no shake
 * - "many": Colab "Many Power" -> instant sparks from combo 1 + gentle screen shake
 * Automatically switches between AI streaming mode and Human typing mode with independent combos.
 */

export const POWER_PRESETS = Object.freeze({
  off: {
    id: "off",
    labelZh: "无威力",
    labelEn: "No Power",
    particleScale: 0,
    shakeScale: 0,
    requiresThreshold: true,
    allowShake: false,
  },
  some: {
    id: "some",
    labelZh: "一定威力",
    labelEn: "Some Power",
    particleScale: 0.85,
    shakeScale: 0,
    requiresThreshold: true,
    allowShake: false,
  },
  many: {
    id: "many",
    labelZh: "超级威力",
    labelEn: "Many Power",
    particleScale: 1.2,
    shakeScale: 1.0,
    requiresThreshold: false,
    allowShake: true,
  },
});

export const LEVEL_META = Object.freeze([
  { level: 0, name: "IDLE", labelZh: "待机", minEnergy: 0 },
  { level: 1, name: "WARMUP", labelZh: "热身", minEnergy: 15 },
  { level: 2, name: "SOME POWER", labelZh: "一定威力", minEnergy: 40 },
  { level: 3, name: "MANY POWER", labelZh: "超级威力", minEnergy: 70 },
  { level: 4, name: "OVERDRIVE", labelZh: "暴走过载", minEnergy: 92 },
]);

export const MODE_PROFILES = Object.freeze({
  ai: {
    mode: "ai",
    windowMs: 750,
    maxSpeedCps: 140,
    defaultTimeoutMs: 2800,
    energyDecayPerSec: 26,
    charsPerCombo: 4,
  },
  human: {
    mode: "human",
    windowMs: 1200,
    maxSpeedCps: 11,
    defaultTimeoutMs: 3500,
    energyDecayPerSec: 18,
    charsPerCombo: 1,
  },
});

function computeLevel(energy) {
  let lvl = 0;
  for (let i = LEVEL_META.length - 1; i >= 0; i--) {
    if (energy >= LEVEL_META[i].minEnergy) {
      lvl = LEVEL_META[i].level;
      break;
    }
  }
  return lvl;
}

class ModeTrack {
  /**
   * @param {"ai" | "human"} mode
   * @param {() => number} getTimeoutMs
   */
  constructor(mode, getTimeoutMs) {
    this.mode = mode;
    this.profile = MODE_PROFILES[mode];
    this.getTimeoutMs = getTimeoutMs;
    this.speedometer = new Speedometer({ windowMs: this.profile.windowMs });
    this.energy = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.charCarry = 0;
    this.level = 0;
    this.lastEventAt = 0;
    this.lastTickAt = 0;
  }

  _timeoutMs() {
    const configured = this.getTimeoutMs();
    return Number.isFinite(configured) && configured >= 1000 ? configured : this.profile.defaultTimeoutMs;
  }

  /**
   * @param {number} chars
   * @param {number} now
   * @param {string} [sampleText]
   */
  emit(chars, now, sampleText) {
    if (chars <= 0) return { levelUp: false, prevLevel: this.level, level: this.level };
    this.tick(now);

    const snap = this.speedometer.record(chars, now, sampleText);
    this.lastEventAt = now;

    this.charCarry += chars;
    const step = Math.max(1, this.profile.charsPerCombo);
    const comboDelta = Math.floor(this.charCarry / step);
    if (comboDelta > 0) {
      this.charCarry -= comboDelta * step;
      this.combo += comboDelta;
      if (this.combo > this.maxCombo) this.maxCombo = this.combo;
    } else if (this.combo === 0) {
      this.combo = 1;
      if (this.combo > this.maxCombo) this.maxCombo = 1;
    }

    const speedRatio = Math.min(1, snap.charsPerSec / this.profile.maxSpeedCps);
    const comboBoost = Math.min(0.28, (this.combo / (this.mode === "ai" ? 260 : 75)) * 0.28);
    const targetEnergy = Math.min(100, (speedRatio * 0.88 + comboBoost) * 100);

    const rise = Math.max(targetEnergy, this.energy + Math.min(14, chars * (this.mode === "ai" ? 0.6 : 4.5)));
    this.energy = Math.min(100, this.energy * 0.35 + rise * 0.65);

    const prevLevel = this.level;
    this.level = computeLevel(this.energy);
    return {
      levelUp: this.level > prevLevel,
      prevLevel,
      level: this.level,
      comboDelta,
    };
  }

  /**
   * @param {number} now
   */
  tick(now) {
    if (!this.lastTickAt) {
      this.lastTickAt = now;
      return;
    }
    const dtSec = Math.max(0, (now - this.lastTickAt) / 1000);
    this.lastTickAt = now;
    if (dtSec === 0) return;

    const timeoutMs = this._timeoutMs();
    const idleMs = this.lastEventAt ? now - this.lastEventAt : Infinity;
    if (idleMs > 350) {
      this.energy = Math.max(0, this.energy - this.profile.energyDecayPerSec * dtSec);
      this.level = computeLevel(this.energy);
    }
    if (idleMs > timeoutMs && this.combo > 0) {
      this.combo = 0;
      this.charCarry = 0;
    }
  }

  /**
   * @param {number} now
   * @param {Record<string, any>} colorConfig
   */
  snapshot(now, colorConfig) {
    this.tick(now);
    const speed = this.speedometer.snapshot(now);
    const meta = LEVEL_META[this.level] || LEVEL_META[0];
    const timeoutMs = this._timeoutMs();
    const idleMs = this.lastEventAt ? Math.max(0, now - this.lastEventAt) : Infinity;
    const comboTimeLeftRatio =
      this.combo > 0 && Number.isFinite(idleMs)
        ? Math.max(0, Math.min(1, 1 - idleMs / timeoutMs))
        : 0;
    const colors = resolveModeColors(this.mode, colorConfig);

    return {
      mode: this.mode,
      energy: Math.round(this.energy * 10) / 10,
      combo: this.combo,
      maxCombo: this.maxCombo,
      comboTimeLeftRatio,
      idleMs,
      level: this.level,
      levelName: meta.name,
      levelLabelZh: meta.labelZh,
      charsPerSec: Math.round(speed.charsPerSec * 10) / 10,
      tokensPerSec: Math.round(speed.tokensPerSec * 10) / 10,
      peakCharsPerSec: Math.round(speed.peakCharsPerSec * 10) / 10,
      peakTokensPerSec: Math.round(speed.peakTokensPerSec * 10) / 10,
      totalChars: speed.totalChars,
      totalTokens: speed.totalTokens,
      primary: colors.primary,
      secondary: colors.secondary,
      accent: colors.primary,
      glow: colors.glow,
      palette: colors.palette,
      rainbow: colors.rainbow,
      active: this.combo > 0 && idleMs <= timeoutMs,
    };
  }

  reset() {
    this.speedometer.reset();
    this.energy = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.charCarry = 0;
    this.level = 0;
    this.lastEventAt = 0;
    this.lastTickAt = 0;
  }
}

export class PowerFSM {
  /**
   * @param {{
   *   enabled?: boolean,
   *   preset?: "off" | "some" | "many",
   *   aiEnabled?: boolean,
   *   humanEnabled?: boolean,
   *   someThreshold?: number,
   *   comboTimeoutSec?: number,
   *   colorPreset?: string,
   *   aiColor?: string,
   *   humanColor?: string,
   *   colorHarmony?: "analogous" | "complementary",
   * }} [options]
   */
  constructor(options = {}) {
    this.enabled = options.enabled ?? true;
    /** @type {"off" | "some" | "many"} */
    this.preset = POWER_PRESETS[options.preset] ? options.preset : "some";
    this.aiEnabled = options.aiEnabled ?? true;
    this.humanEnabled = options.humanEnabled ?? true;
    this.someThreshold = options.someThreshold ?? 20;
    this.comboTimeoutSec = options.comboTimeoutSec ?? 3.2;
    this.colorConfig = {
      colorPreset: options.colorPreset || "dual",
      aiColor: options.aiColor || "#38bdf8",
      humanColor: options.humanColor || "#fb923c",
      colorHarmony: options.colorHarmony || "analogous",
    };

    /** @type {"ai" | "human"} */
    this.activeMode = "ai";
    const getTimeout = () => this.comboTimeoutSec * 1000;
    this.tracks = {
      ai: new ModeTrack("ai", getTimeout),
      human: new ModeTrack("human", getTimeout),
    };
  }

  setPreset(preset) {
    if (POWER_PRESETS[preset]) this.preset = preset;
  }

  updateColorConfig(patch) {
    this.colorConfig = { ...this.colorConfig, ...patch };
  }

  /**
   * @param {"ai" | "human"} mode
   * @param {number} chars
   * @param {number} [now]
   * @param {string} [sampleText]
   */
  emit(mode, chars, now = Date.now(), sampleText) {
    if (!this.enabled || this.preset === "off") return null;
    if (mode === "ai" && !this.aiEnabled) return null;
    if (mode === "human" && !this.humanEnabled) return null;
    const track = this.tracks[mode];
    if (!track) return null;

    this.activeMode = mode;
    const res = track.emit(chars, now, sampleText);
    const snap = track.snapshot(now, this.colorConfig);
    const presetMeta = POWER_PRESETS[this.preset];

    // Colab faithful threshold gate: "some" waits for combo >= someThreshold; "many" sparks immediately
    const sparksAllowed = presetMeta.requiresThreshold
      ? snap.combo >= Math.max(0, this.someThreshold)
      : true;

    const shakeAllowed = presetMeta.allowShake;

    return {
      ...snap,
      enabled: this.enabled,
      preset: this.preset,
      presetMeta,
      someThreshold: this.someThreshold,
      levelUp: res.levelUp,
      prevLevel: res.prevLevel,
      sparksAllowed,
      shakeAllowed,
    };
  }

  tick(now = Date.now()) {
    this.tracks.ai.tick(now);
    this.tracks.human.tick(now);
  }

  snapshot(now = Date.now()) {
    this.tick(now);
    const active = this.tracks[this.activeMode].snapshot(now, this.colorConfig);
    const presetMeta = POWER_PRESETS[this.preset];
    return {
      ...active,
      enabled: this.enabled,
      preset: this.preset,
      presetMeta,
      aiEnabled: this.aiEnabled,
      humanEnabled: this.humanEnabled,
      someThreshold: this.someThreshold,
      sparksAllowed: presetMeta.requiresThreshold
        ? active.combo >= Math.max(0, this.someThreshold)
        : true,
      tracks: {
        ai: this.tracks.ai.snapshot(now, this.colorConfig),
        human: this.tracks.human.snapshot(now, this.colorConfig),
      },
    };
  }

  reset() {
    this.tracks.ai.reset();
    this.tracks.human.reset();
  }
}
