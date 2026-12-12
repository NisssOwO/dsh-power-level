// Generated from src/ by npm run build. Do not edit manually.
(()=>{
window.__ModuleLoader__.load({id:"dsh-power-level",factory:(require)=>{
var module={exports:{}};var exports=module.exports;
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/entry.js
var entry_exports = {};
__export(entry_exports, {
  apply: () => apply,
  inject: () => inject,
  name: () => name
});
module.exports = __toCommonJS(entry_exports);
var React2 = __toESM(require("react"), 1);

// ../../packages/core/src/speedometer.js
function estimateTokens(chars, sampleText) {
  if (chars <= 0) return 0;
  if (!sampleText) {
    return chars * 0.45;
  }
  let cjk = 0;
  let other = 0;
  for (let i = 0; i < sampleText.length; i++) {
    const code = sampleText.charCodeAt(i);
    if (code >= 19968 && code <= 40959 || code >= 13312 && code <= 19903 || code >= 12288 && code <= 12351 || code >= 65280 && code <= 65519) {
      cjk++;
    } else {
      other++;
    }
  }
  const total = cjk + other;
  if (total === 0) return chars * 0.45;
  const ratio = chars / total;
  return (cjk * 0.72 + other * 0.28) * ratio;
}
var Speedometer = class {
  /**
   * @param {{ windowMs?: number }} [options]
   */
  constructor(options = {}) {
    this.windowMs = options.windowMs ?? 800;
    this.samples = [];
    this.peakCharsPerSec = 0;
    this.peakTokensPerSec = 0;
    this.totalChars = 0;
    this.totalTokens = 0;
    this.lastEventAt = 0;
  }
  /**
   * @param {number} chars
   * @param {number} [now]
   * @param {string} [sampleText]
   */
  record(chars, now = Date.now(), sampleText) {
    if (!Number.isFinite(chars) || chars <= 0) return this.snapshot(now);
    const tokens = estimateTokens(chars, sampleText);
    this.samples.push({ t: now, chars, tokens });
    this.totalChars += chars;
    this.totalTokens += tokens;
    this.lastEventAt = now;
    return this.snapshot(now);
  }
  /**
   * @param {number} [now]
   */
  prune(now = Date.now()) {
    const cutoff = now - this.windowMs;
    let drop = 0;
    while (drop < this.samples.length && this.samples[drop].t < cutoff) {
      drop++;
    }
    if (drop > 0) this.samples.splice(0, drop);
  }
  /**
   * @param {number} [now]
   */
  snapshot(now = Date.now()) {
    this.prune(now);
    if (this.samples.length === 0) {
      return {
        charsPerSec: 0,
        tokensPerSec: 0,
        peakCharsPerSec: this.peakCharsPerSec,
        peakTokensPerSec: this.peakTokensPerSec,
        totalChars: this.totalChars,
        totalTokens: Math.round(this.totalTokens),
        lastEventAt: this.lastEventAt
      };
    }
    let sumChars = 0;
    let sumTokens = 0;
    for (let i = 0; i < this.samples.length; i++) {
      sumChars += this.samples[i].chars;
      sumTokens += this.samples[i].tokens;
    }
    const spanMs = Math.max(250, Math.min(this.windowMs, now - this.samples[0].t + 120));
    const factor = 1e3 / spanMs;
    const charsPerSec = sumChars * factor;
    const tokensPerSec = sumTokens * factor;
    if (charsPerSec > this.peakCharsPerSec) this.peakCharsPerSec = charsPerSec;
    if (tokensPerSec > this.peakTokensPerSec) this.peakTokensPerSec = tokensPerSec;
    return {
      charsPerSec,
      tokensPerSec,
      peakCharsPerSec: this.peakCharsPerSec,
      peakTokensPerSec: this.peakTokensPerSec,
      totalChars: this.totalChars,
      totalTokens: Math.round(this.totalTokens),
      lastEventAt: this.lastEventAt
    };
  }
  resetPeak() {
    this.peakCharsPerSec = 0;
    this.peakTokensPerSec = 0;
    this.totalChars = 0;
    this.totalTokens = 0;
  }
  reset() {
    this.samples = [];
    this.lastEventAt = 0;
    this.resetPeak();
  }
};

// ../../packages/core/src/colors.js
var COLOR_PRESETS = Object.freeze({
  colab: {
    id: "colab",
    labelZh: "Colab \u539F\u7248",
    aiColor: "#ef4444",
    humanColor: "#ef4444",
    harmony: "analogous",
    multiPalette: ["#ff2d2d", "#ef4444", "#dc2626", "#ff5722", "#ff7043", "#ffab00"],
    aiSecondary: "#ff7043",
    humanSecondary: "#ffab00",
    preview: "linear-gradient(135deg, #dc2626 0%, #ef4444 45%, #ff6b1a 80%, #ffab00 100%)"
  },
  dual: {
    id: "dual",
    labelZh: "\u9ED8\u8BA4\u53CC\u8272",
    aiColor: "#38bdf8",
    humanColor: "#fb923c",
    harmony: "analogous",
    preview: "linear-gradient(135deg, #38bdf8, #818cf8 50%, #fb923c)"
  },
  cyber: {
    id: "cyber",
    labelZh: "\u8D5B\u535A\u9713\u8679",
    aiColor: "#22d3ee",
    humanColor: "#f43f5e",
    harmony: "complementary",
    preview: "linear-gradient(135deg, #22d3ee, #f43f5e)"
  },
  matrix: {
    id: "matrix",
    labelZh: "\u7FE0\u7EFF\u77E9\u9635",
    aiColor: "#22c55e",
    humanColor: "#84cc16",
    harmony: "analogous",
    preview: "linear-gradient(135deg, #22c55e, #2dd4bf)"
  },
  sakura: {
    id: "sakura",
    labelZh: "\u6A31\u82B1\u7C89\u7D2B",
    aiColor: "#f472b6",
    humanColor: "#fb7185",
    harmony: "analogous",
    preview: "linear-gradient(135deg, #f472b6, #c084fc)"
  },
  text: {
    id: "text",
    labelZh: "\u8DDF\u968F\u6B63\u6587",
    aiColor: "#cbd5e1",
    humanColor: "#cbd5e1",
    harmony: "analogous",
    followText: true,
    preview: "linear-gradient(135deg, #e2e8f0, #94a3b8)"
  },
  rainbow: {
    id: "rainbow",
    labelZh: "\u6781\u5149\u5F69\u8679",
    aiColor: "#f472b6",
    humanColor: "#facc15",
    harmony: "analogous",
    rainbow: true,
    preview: "linear-gradient(135deg, #38bdf8, #c084fc, #f472b6, #facc15, #4ade80)"
  },
  custom: {
    id: "custom",
    labelZh: "\u81EA\u5B9A\u4E49\u4E3B\u8272",
    aiColor: "#38bdf8",
    humanColor: "#fb923c",
    harmony: "analogous",
    preview: "conic-gradient(#38bdf8, #a855f7, #fb923c, #facc15, #22c55e, #38bdf8)"
  }
});
function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}
function hexToRgb(hex) {
  let clean = String(hex || "").trim().replace(/^#/, "");
  if (clean.length === 3) {
    clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
  }
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    return { r: 56, g: 189, b: 248 };
  }
  const num = parseInt(clean, 16);
  return {
    r: num >> 16 & 255,
    g: num >> 8 & 255,
    b: num & 255
  };
}
function hexToHsl(hex) {
  const { r: r255, g: g255, b: b255 } = hexToRgb(hex);
  const r = r255 / 255;
  const g = g255 / 255;
  const b = b255 / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h3 = 0;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (d !== 0) {
    if (max === r) h3 = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h3 = ((b - r) / d + 2) * 60;
    else h3 = ((r - g) / d + 4) * 60;
  }
  return {
    h: Math.round(h3) % 360,
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}
function hslToHex(h3, s, l) {
  const hh = (h3 % 360 + 360) % 360;
  const ss = clamp(s, 0, 100) / 100;
  const ll = clamp(l, 0, 100) / 100;
  const c = (1 - Math.abs(2 * ll - 1)) * ss;
  const x = c * (1 - Math.abs(hh / 60 % 2 - 1));
  const m = ll - c / 2;
  let r = 0, g = 0, b = 0;
  if (hh < 60) [r, g, b] = [c, x, 0];
  else if (hh < 120) [r, g, b] = [x, c, 0];
  else if (hh < 180) [r, g, b] = [0, c, x];
  else if (hh < 240) [r, g, b] = [0, x, c];
  else if (hh < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const toHex = (n) => Math.round((n + m) * 255).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}
function cssRgbToHex(cssColor) {
  const m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(String(cssColor || "").trim());
  if (!m) return null;
  const toHex = (v) => clamp(Number(v), 0, 255).toString(16).padStart(2, "0");
  return `#${toHex(m[1])}${toHex(m[2])}${toHex(m[3])}`;
}
function deriveHarmonyPalette(primaryHex, harmony = "analogous") {
  const { h: h3, s, l } = hexToHsl(primaryHex);
  const { r: r0, g: g0, b: b0 } = hexToRgb(primaryHex);
  const chroma = (Math.max(r0, g0, b0) - Math.min(r0, g0, b0)) / 255;
  const shift = harmony === "complementary" ? 150 : 32;
  if (s < 16 || chroma < 0.08) {
    const neutralS = Math.min(s, 10);
    const primary2 = hslToHex(h3, neutralS, l);
    const secondary2 = hslToHex(h3, neutralS, l > 55 ? clamp(l - 18, 35, 82) : clamp(l + 24, 30, 80));
    const highlight2 = hslToHex(h3, 0, clamp(l + 24, 72, 98));
    const deep2 = hslToHex(h3, neutralS, clamp(l - 22, 18, 65));
    const { r: r2, g: g2, b: b2 } = hexToRgb(primary2);
    return {
      primary: primary2,
      secondary: secondary2,
      highlight: highlight2,
      deep: deep2,
      glow: `rgba(${r2}, ${g2}, ${b2}, 0.38)`,
      palette: [primary2, secondary2, highlight2, deep2, primary2],
      rainbow: false
    };
  }
  const primary = hslToHex(h3, s, l);
  const secondary = hslToHex(h3 + shift, clamp(s + 4, 25, 95), clamp(l, 42, 72));
  const highlight = hslToHex(h3 - 10, clamp(s - 8, 10, 95), clamp(l + 22, 65, 94));
  const deep = hslToHex(h3 + Math.round(shift * 1.35), clamp(s + 6, 25, 95), clamp(l - 10, 28, 62));
  const { r, g, b } = hexToRgb(primary);
  const glow = `rgba(${r}, ${g}, ${b}, 0.42)`;
  return {
    primary,
    secondary,
    highlight,
    deep,
    glow,
    palette: [primary, secondary, highlight, deep, primary],
    rainbow: false
  };
}
function resolveModeColors(mode, config = {}) {
  const presetId = config.colorPreset && COLOR_PRESETS[config.colorPreset] ? config.colorPreset : "dual";
  const preset = COLOR_PRESETS[presetId];
  if (preset.multiPalette) {
    const isAi = mode === "ai";
    const primary = isAi ? preset.aiColor : preset.humanColor;
    const secondary = isAi ? preset.aiSecondary : preset.humanSecondary;
    const { r, g, b } = hexToRgb(primary);
    return {
      primary,
      secondary,
      highlight: "#ffd166",
      deep: "#b91c1c",
      glow: `rgba(${r}, ${g}, ${b}, 0.52)`,
      palette: preset.multiPalette,
      rainbow: false,
      multiPalette: true
    };
  }
  if (preset.rainbow) {
    return {
      primary: mode === "ai" ? "#f472b6" : "#facc15",
      secondary: mode === "ai" ? "#38bdf8" : "#4ade80",
      highlight: "#ffffff",
      deep: "#c084fc",
      glow: "rgba(244, 114, 182, 0.45)",
      palette: ["#38bdf8", "#818cf8", "#f472b6", "#fb923c", "#facc15", "#4ade80"],
      rainbow: true
    };
  }
  if (preset.followText) {
    let textHex = "#cbd5e1";
    try {
      if (typeof document !== "undefined" && typeof window !== "undefined") {
        const host = document.querySelector("main") || document.body;
        const computed = window.getComputedStyle(host).color;
        const parsed = cssRgbToHex(computed);
        if (parsed) textHex = parsed;
      }
    } catch {
    }
    return deriveHarmonyPalette(textHex, "analogous");
  }
  const primaryHex = presetId === "custom" ? mode === "ai" ? config.aiColor || "#38bdf8" : config.humanColor || "#fb923c" : mode === "ai" ? preset.aiColor : preset.humanColor;
  const harmony = presetId === "custom" ? config.colorHarmony || "analogous" : preset.harmony;
  return deriveHarmonyPalette(primaryHex, harmony);
}

// ../../packages/core/src/power-fsm.js
var POWER_PRESETS = Object.freeze({
  off: {
    id: "off",
    labelZh: "\u65E0\u5A01\u529B",
    labelEn: "No Power",
    particleScale: 0,
    shakeScale: 0,
    requiresThreshold: true,
    allowShake: false
  },
  some: {
    id: "some",
    labelZh: "\u4E00\u5B9A\u5A01\u529B",
    labelEn: "Some Power",
    particleScale: 0.85,
    shakeScale: 0,
    requiresThreshold: true,
    allowShake: false
  },
  many: {
    id: "many",
    labelZh: "\u8D85\u7EA7\u5A01\u529B",
    labelEn: "Many Power",
    particleScale: 1.2,
    shakeScale: 1,
    requiresThreshold: false,
    allowShake: true
  }
});
var LEVEL_META = Object.freeze([
  { level: 0, name: "IDLE", labelZh: "\u5F85\u673A", minEnergy: 0 },
  { level: 1, name: "WARMUP", labelZh: "\u70ED\u8EAB", minEnergy: 15 },
  { level: 2, name: "SOME POWER", labelZh: "\u4E00\u5B9A\u5A01\u529B", minEnergy: 40 },
  { level: 3, name: "MANY POWER", labelZh: "\u8D85\u7EA7\u5A01\u529B", minEnergy: 70 },
  { level: 4, name: "OVERDRIVE", labelZh: "\u66B4\u8D70\u8FC7\u8F7D", minEnergy: 92 }
]);
var MODE_PROFILES = Object.freeze({
  ai: {
    mode: "ai",
    windowMs: 750,
    maxSpeedCps: 140,
    defaultTimeoutMs: 2800,
    energyDecayPerSec: 26,
    charsPerCombo: 4
  },
  human: {
    mode: "human",
    windowMs: 1200,
    maxSpeedCps: 11,
    defaultTimeoutMs: 3500,
    energyDecayPerSec: 18,
    charsPerCombo: 1
  }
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
var ModeTrack = class {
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
    return Number.isFinite(configured) && configured >= 1e3 ? configured : this.profile.defaultTimeoutMs;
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
    const comboBoost = Math.min(0.28, this.combo / (this.mode === "ai" ? 260 : 75) * 0.28);
    const targetEnergy = Math.min(100, (speedRatio * 0.88 + comboBoost) * 100);
    const rise = Math.max(targetEnergy, this.energy + Math.min(14, chars * (this.mode === "ai" ? 0.6 : 4.5)));
    this.energy = Math.min(100, this.energy * 0.35 + rise * 0.65);
    const prevLevel = this.level;
    this.level = computeLevel(this.energy);
    return {
      levelUp: this.level > prevLevel,
      prevLevel,
      level: this.level,
      comboDelta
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
    const dtSec = Math.max(0, (now - this.lastTickAt) / 1e3);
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
    const comboTimeLeftRatio = this.combo > 0 && Number.isFinite(idleMs) ? Math.max(0, Math.min(1, 1 - idleMs / timeoutMs)) : 0;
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
      active: this.combo > 0 && idleMs <= timeoutMs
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
};
var PowerFSM = class {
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
    this.preset = POWER_PRESETS[options.preset] ? options.preset : "some";
    this.aiEnabled = options.aiEnabled ?? true;
    this.humanEnabled = options.humanEnabled ?? true;
    this.someThreshold = options.someThreshold ?? 20;
    this.comboTimeoutSec = options.comboTimeoutSec ?? 3.2;
    this.colorConfig = {
      colorPreset: options.colorPreset || "dual",
      aiColor: options.aiColor || "#38bdf8",
      humanColor: options.humanColor || "#fb923c",
      colorHarmony: options.colorHarmony || "analogous"
    };
    this.activeMode = "ai";
    const getTimeout = () => this.comboTimeoutSec * 1e3;
    this.tracks = {
      ai: new ModeTrack("ai", getTimeout),
      human: new ModeTrack("human", getTimeout)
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
    const sparksAllowed = presetMeta.requiresThreshold ? snap.combo >= Math.max(0, this.someThreshold) : true;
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
      shakeAllowed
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
      sparksAllowed: presetMeta.requiresThreshold ? active.combo >= Math.max(0, this.someThreshold) : true,
      tracks: {
        ai: this.tracks.ai.snapshot(now, this.colorConfig),
        human: this.tracks.human.snapshot(now, this.colorConfig)
      }
    };
  }
  reset() {
    this.tracks.ai.reset();
    this.tracks.human.reset();
  }
};

// ../../packages/core/src/particles.js
var MAX_PARTICLES = 320;
var ParticleOverlay = class {
  /**
   * @param {{ container?: HTMLElement, zIndex?: number, scoped?: boolean }} [options]
   */
  constructor(options = {}) {
    this.container = options.container || null;
    this.scoped = Boolean(options.scoped && options.container);
    this.zIndex = options.zIndex ?? 2147483e3;
    this.canvas = null;
    this.ctx = null;
    this.particles = [];
    this.rafId = 0;
    this.lastFrameAt = 0;
    this.lastBurstAt = 0;
    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.disposed = false;
    this.rainbowHue = 190;
    this._onResize = () => this.resize();
    this._loop = (ts) => this.frame(ts);
  }
  mount() {
    if (typeof document === "undefined" || this.canvas) return;
    const host = this.container || document.body;
    if (!host) return;
    const canvas = document.createElement("canvas");
    canvas.dataset.powerLevelCanvas = "true";
    canvas.style.position = this.scoped ? "absolute" : "fixed";
    canvas.style.inset = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.pointerEvents = "none";
    canvas.style.zIndex = String(this.zIndex);
    host.appendChild(canvas);
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.resize();
    window.addEventListener("resize", this._onResize, { passive: true });
  }
  resize() {
    if (!this.canvas || typeof window === "undefined") return;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (this.scoped && this.container) {
      const rect = this.container.getBoundingClientRect();
      this.width = Math.max(1, rect.width);
      this.height = Math.max(1, rect.height);
    } else {
      this.width = Math.max(1, window.innerWidth);
      this.height = Math.max(1, window.innerHeight);
    }
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    if (this.ctx) {
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
  }
  /**
   * Spawn an explosive radial burst of sparks at (x, y) that arcs and bounces.
   * @param {{
   *   x: number,
   *   y: number,
   *   floorY?: number,
   *   mode: "ai" | "human",
   *   level: number,
   *   palette: string[],
   *   rainbow?: boolean,
   *   scale?: number,
   *   levelUp?: boolean,
   *   particleSize?: number,
   *   particleCount?: number,
   *   particleSpeed?: number,
   *   particleLifeMs?: number,
   *   particleBounce?: number,
   *   particleShape?: "dot" | "spark" | "pixel",
   * }} opts
   */
  burst(opts) {
    if (this.disposed) return;
    if (!this.canvas) this.mount();
    if (!this.ctx) return;
    if (typeof window !== "undefined") {
      if (this.scoped && this.container) {
        const rect = this.container.getBoundingClientRect();
        if (Math.abs(rect.width - this.width) > 2 || Math.abs(rect.height - this.height) > 2) {
          this.resize();
        }
      } else if (window.innerWidth !== this.width || window.innerHeight !== this.height) {
        this.resize();
      }
    }
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    const minGap = opts.mode === "ai" ? 26 : 12;
    if (!opts.levelUp && now - this.lastBurstAt < minGap) return;
    this.lastBurstAt = now;
    const scale = opts.scale ?? 1;
    if (scale <= 0) return;
    const baseSize = Math.max(0.6, Math.min(6, opts.particleSize ?? 1.6));
    const userCount = Math.max(1, Math.min(24, opts.particleCount ?? 10));
    const speedMul = Math.max(0.3, Math.min(2.5, opts.particleSpeed ?? 1));
    const lifeSec = Math.max(0.25, Math.min(1.8, (opts.particleLifeMs ?? 780) / 1e3));
    const bounce = Math.max(0, Math.min(0.92, opts.particleBounce ?? 0.64));
    const shape = opts.particleShape || "dot";
    const count = Math.max(
      2,
      Math.round((opts.levelUp ? userCount * 1.85 + 6 : userCount) * scale)
    );
    const palette = opts.palette && opts.palette.length > 0 ? opts.palette : ["#38bdf8"];
    const rawFloor = typeof opts.floorY === "number" && Number.isFinite(opts.floorY) ? opts.floorY : opts.y + 88;
    const floorY = Math.max(opts.y + 24, Math.min(this.height - 4, rawFloor));
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= MAX_PARTICLES) {
        this.particles.shift();
      }
      const angle = Math.random() * Math.PI * 2;
      const radialSpeed = ((opts.levelUp ? 160 : 95) + Math.random() * (245 + opts.level * 28)) * speedMul;
      const upwardKick = (125 + Math.random() * 140) * speedMul;
      const vx = Math.cos(angle) * radialSpeed * 1.15;
      const vy = Math.sin(angle) * radialSpeed * 0.85 - upwardKick;
      const size = baseSize * (0.62 + Math.random() * 0.85);
      let color;
      if (opts.rainbow) {
        this.rainbowHue = (this.rainbowHue + 15) % 360;
        color = `hsl(${this.rainbowHue}, 90%, 68%)`;
      } else {
        color = palette[Math.floor(Math.random() * palette.length)];
      }
      this.particles.push({
        x: opts.x + (Math.random() - 0.5) * 3,
        y: opts.y + (Math.random() - 0.5) * 3,
        vx,
        vy,
        gravity: (1080 + Math.random() * 240) * speedMul,
        drag: 0.991,
        bounce,
        floorY,
        size,
        life: 0,
        maxLife: lifeSec * (0.72 + Math.random() * 0.55),
        color,
        shape
      });
    }
    if (!this.rafId) {
      this.lastFrameAt = 0;
      this.rafId = requestAnimationFrame(this._loop);
    }
  }
  frame(ts) {
    if (this.disposed || !this.ctx) {
      this.rafId = 0;
      return;
    }
    if (!this.lastFrameAt) this.lastFrameAt = ts;
    const dt = Math.min(0.04, Math.max(1e-3, (ts - this.lastFrameAt) / 1e3));
    this.lastFrameAt = ts;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);
    let writeIdx = 0;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) continue;
      const decay = Math.pow(p.drag, dt * 60);
      p.vx *= decay;
      p.vy = p.vy * decay + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const r = Math.max(0.5, p.size);
      if (p.bounce > 0 && p.y + r >= p.floorY && p.vy > 0) {
        p.y = p.floorY - r;
        if (p.vy > 48) {
          p.vy = -p.vy * p.bounce;
          p.vx *= 0.84;
        } else {
          p.vy = 0;
          p.vx *= 0.78;
        }
      }
      if (p.bounce > 0) {
        if (p.x - r < 2 && p.vx < 0) {
          p.x = r + 2;
          p.vx = -p.vx * p.bounce;
        } else if (p.x + r > this.width - 2 && p.vx > 0) {
          p.x = this.width - r - 2;
          p.vx = -p.vx * p.bounce;
        }
        if (p.y - r < 2 && p.vy < 0) {
          p.y = r + 2;
          p.vy = -p.vy * p.bounce;
        }
      }
      const progress = p.life / p.maxLife;
      const alpha = progress < 0.55 ? 0.96 : Math.max(0, 0.96 * (1 - (progress - 0.55) / 0.45));
      const drawR = Math.max(0.45, r * (1 - progress * 0.25));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;
      if (p.shape === "spark") {
        ctx.lineWidth = Math.max(0.85, drawR * 0.85);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.022, p.y - p.vy * 0.022);
        ctx.stroke();
      } else if (p.shape === "pixel") {
        const d = drawR * 1.9;
        ctx.fillRect(p.x - d * 0.5, p.y - d * 0.5, d, d);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, drawR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      this.particles[writeIdx++] = p;
    }
    this.particles.length = writeIdx;
    if (this.particles.length > 0) {
      this.rafId = requestAnimationFrame(this._loop);
    } else {
      this.rafId = 0;
    }
  }
  destroy() {
    this.disposed = true;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    if (typeof window !== "undefined") {
      window.removeEventListener("resize", this._onResize);
    }
    if (this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
    this.canvas = null;
    this.ctx = null;
    this.particles = [];
  }
};

// ../../packages/core/src/shake.js
var SPRING_STEPS = [1, -0.68, 0.36, -0.16, 0];
var ShakeController = class {
  /**
   * @param {{ getTarget?: () => HTMLElement | null, enabled?: boolean, maxPx?: number }} [options]
   */
  constructor(options = {}) {
    this.getTarget = options.getTarget || (() => typeof document !== "undefined" ? document.body : null);
    this.enabled = options.enabled ?? true;
    this.maxPx = options.maxPx ?? 2.8;
    this.timerId = 0;
    this.lastShakeAt = 0;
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
      if (mult === 0 || mult === void 0) {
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
};

// ../../packages/core/src/sound.js
var SoundSynth = class {
  /**
   * @param {{ enabled?: boolean, volume?: number }} [options]
   */
  constructor(options = {}) {
    this.enabled = options.enabled ?? false;
    this.volume = options.volume ?? 0.08;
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
      this.ctx.resume().catch(() => {
      });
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
      gain.gain.setValueAtTime(1e-4, t);
      gain.gain.linearRampToValueAtTime(this.volume * 0.6, t + 5e-3);
      gain.gain.exponentialRampToValueAtTime(1e-4, t + 0.042);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.048);
    } catch {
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
        gain.gain.setValueAtTime(1e-4, start);
        gain.gain.linearRampToValueAtTime(this.volume, start + 0.01);
        gain.gain.exponentialRampToValueAtTime(1e-4, start + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.16);
      });
    } catch {
    }
  }
  destroy() {
    if (this.ctx) {
      this.ctx.close().catch(() => {
      });
      this.ctx = null;
    }
  }
};

// ../../packages/core/src/hud.js
var HUD_STYLE_ID = "power-level-hud-style-v5";
var RAINBOW_GRADIENT = "linear-gradient(90deg, #38bdf8, #c084fc, #f472b6, #facc15, #4ade80)";
var HUD_CSS = `
.pl-float-wrap {
  --pl-accent: #38bdf8;
  position: fixed;
  z-index: 2147483001;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif;
  user-select: none;
  pointer-events: none;
  display: flex;
  flex-direction: column;
}
.pl-float-wrap.pl-align-right { align-items: flex-end; }
.pl-float-wrap.pl-align-left  { align-items: flex-start; }

.pl-float-wrap.pl-scoped {
  position: relative;
  right: auto !important; bottom: auto !important; left: auto !important; top: auto !important;
  width: 100%;
  align-items: stretch;
}

.pl-float {
  pointer-events: none;
  display: flex;
  flex-direction: column;
  align-items: inherit;
  transition: opacity 260ms ease, transform 220ms ease;
  opacity: 1;
  transform: translateY(0);
}
.pl-float.pl-idle-hidden {
  opacity: 0;
  transform: translateY(4px);
}

.pl-top-line {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
}
.pl-mode-tag {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
  opacity: 0.88;
  text-transform: uppercase;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.45);
}
.pl-combo-num {
  display: inline-block;
  font-size: 34px;
  font-weight: 900;
  line-height: 1;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
  transform-origin: center bottom;
  transition: transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
.pl-combo-x {
  font-size: 13px;
  font-weight: 800;
  opacity: 0.82;
  margin-left: 1px;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.4);
}

.pl-timer-track {
  width: 128px;
  height: 2.5px;
  margin-top: 5px;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.28);
  overflow: hidden;
}
.pl-timer-fill {
  height: 100%;
  width: 0%;
  border-radius: 999px;
  transition: width 80ms linear;
}

.pl-speed-line {
  margin-top: 4px;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.42);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: #f1f5f9;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
  font-variant-numeric: tabular-nums;
}

.pl-drawer {
  --pl-accent: #38bdf8;
  position: fixed;
  z-index: 2147483002;
  pointer-events: auto;
  width: 292px;
  max-height: min(72vh, 520px);
  overflow-y: auto;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif;
  user-select: none;
  background: rgba(15, 23, 42, 0.94);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid rgba(148, 163, 184, 0.28);
  border-radius: 14px;
  padding: 12px;
  color: #f8fafc;
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.45);
  display: none;
  flex-direction: column;
  gap: 10px;
  font-size: 12px;
}
.pl-drawer.pl-open {
  display: flex;
}

.pl-sec-title {
  font-size: 11px;
  font-weight: 700;
  color: #94a3b8;
  letter-spacing: 0.04em;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.pl-btn-group {
  display: flex;
  gap: 4px;
}
.pl-seg {
  flex: 1;
  appearance: none;
  border: 1px solid rgba(148, 163, 184, 0.24);
  background: rgba(30, 41, 59, 0.65);
  color: #cbd5e1;
  font-size: 11px;
  font-weight: 600;
  padding: 5px 6px;
  border-radius: 7px;
  cursor: pointer;
}
.pl-seg.pl-active {
  border-color: var(--pl-accent);
  background: rgba(148, 163, 184, 0.2);
  color: #f8fafc;
}
.pl-check-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  cursor: pointer;
}
.pl-slider-row {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.pl-slider-head {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: #cbd5e1;
  font-variant-numeric: tabular-nums;
}
.pl-slider-row input[type="range"] {
  width: 100%;
  accent-color: var(--pl-accent);
  cursor: pointer;
  margin: 0;
}
.pl-preset-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 5px;
}
.pl-preset-chip {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid rgba(148, 163, 184, 0.24);
  background: rgba(30, 41, 59, 0.65);
  color: #cbd5e1;
  font-size: 11px;
  font-weight: 600;
  padding: 5px 7px;
  border-radius: 7px;
  cursor: pointer;
  text-align: left;
}
.pl-preset-chip.pl-active {
  border-color: var(--pl-accent);
  background: rgba(148, 163, 184, 0.2);
  color: #f8fafc;
}
.pl-preset-dot {
  width: 11px;
  height: 11px;
  border-radius: 999px;
  flex-shrink: 0;
  border: 1px solid rgba(255, 255, 255, 0.35);
}
.pl-color-pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.pl-color-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  background: rgba(30, 41, 59, 0.55);
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 8px;
  padding: 5px 8px;
  font-size: 11px;
}
.pl-color-swatches {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.pl-color-box input[type="color"] {
  width: 22px;
  height: 18px;
  border: none;
  background: transparent;
  padding: 0;
  cursor: pointer;
}
.pl-auto-swatch {
  width: 14px;
  height: 14px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.35);
  display: inline-block;
}
.pl-divider {
  height: 1px;
  background: rgba(148, 163, 184, 0.16);
}
`;
var PowerHud = class {
  /**
   * @param {{
   *   container?: HTMLElement,
   *   scoped?: boolean,
   *   getSafeBounds?: () => { left: number, right: number, top: number, bottom: number },
   *   initialConfig: Record<string, any>,
   *   onConfigChange: (patch: Record<string, any>) => void,
   *   onTestBurst?: (mode?: "ai" | "human" | "both") => void,
   *   onResetDefaults?: () => void,
   * }} options
   */
  constructor(options) {
    this.container = options.container || null;
    this.scoped = Boolean(options.scoped && options.container);
    this.getSafeBounds = options.getSafeBounds || null;
    this.config = { ...options.initialConfig };
    this.onConfigChange = options.onConfigChange;
    this.onTestBurst = options.onTestBurst || (() => {
    });
    this.onResetDefaults = options.onResetDefaults || (() => {
    });
    this.root = null;
    this.drawerEl = null;
    this.anchorEl = null;
    this.styleEl = null;
    this.drawerOpen = false;
    this.lastCombo = 0;
    this.popTimer = 0;
    this.previewTimer = 0;
    this.previewActive = false;
    this._lastBoundsCheckAt = 0;
    this._onResize = () => {
      this.repositionFloat();
      if (this.drawerOpen) this.positionDrawer();
    };
    this._onDocPointerDown = (ev) => {
      if (!this.drawerOpen) return;
      const target = ev.target;
      if (!(target instanceof Node)) return;
      if (this.drawerEl && this.drawerEl.contains(target)) return;
      if (target instanceof HTMLElement && target.closest("[data-power-level-trigger]")) return;
      this.closeDrawer();
    };
    this._onDocKeyDown = (ev) => {
      if (this.drawerOpen && ev.key === "Escape") {
        this.closeDrawer();
      }
    };
  }
  mount() {
    if (typeof document === "undefined" || this.root) return;
    let style = document.getElementById(HUD_STYLE_ID);
    if (!style) {
      style = document.createElement("style");
      style.id = HUD_STYLE_ID;
      style.textContent = HUD_CSS;
      document.head.appendChild(style);
      this.styleEl = /** @type {HTMLStyleElement} */
      style;
    }
    const host = this.container || document.body;
    if (!host) return;
    const root = document.createElement("div");
    root.className = this._wrapClass();
    root.dataset.powerLevelHud = "true";
    root.innerHTML = `
      <div class="pl-float pl-idle-hidden" data-pl="float">
        <div class="pl-top-line">
          <span class="pl-mode-tag" data-pl="modeText">AI</span>
          <span class="pl-combo-num" data-pl="combo">0</span><span class="pl-combo-x">x</span>
        </div>
        <div class="pl-timer-track">
          <div class="pl-timer-fill" data-pl="bar"></div>
        </div>
        <div class="pl-speed-line" data-pl="speed">0 \u5B57/s</div>
      </div>
    `;
    const colorChipsHtml = Object.values(COLOR_PRESETS).map(
      (p) => `<button type="button" class="pl-preset-chip" data-pl-color-preset="${p.id}"><span class="pl-preset-dot" style="background:${p.preview};"></span><span>${p.labelZh}</span></button>`
    ).join("");
    const drawer = document.createElement("div");
    drawer.className = "pl-drawer";
    drawer.dataset.powerLevelHud = "true";
    drawer.innerHTML = `
      <div class="pl-sec-title">
        <span>Power Level \u8BBE\u7F6E</span>
        <label class="pl-check-row" style="font-weight:600;color:#e2e8f0;">
          <span>\u542F\u7528</span>
          <input type="checkbox" data-pl-check="enabled" />
        </label>
      </div>

      <div class="pl-btn-group">
        <button type="button" class="pl-seg" data-pl-preset="off">\u65E0\u5A01\u529B</button>
        <button type="button" class="pl-seg" data-pl-preset="some">\u4E00\u5B9A\u5A01\u529B</button>
        <button type="button" class="pl-seg" data-pl-preset="many">\u8D85\u7EA7\u5A01\u529B</button>
      </div>

      <div style="display:flex;gap:12px;">
        <label class="pl-check-row" style="flex:1;"><span>AI \u5410\u5B57</span><input type="checkbox" data-pl-check="aiEnabled" /></label>
        <label class="pl-check-row" style="flex:1;"><span>\u4EBA\u7C7B\u6253\u5B57</span><input type="checkbox" data-pl-check="humanEnabled" /></label>
      </div>

      <div class="pl-divider"></div>
      <div class="pl-sec-title"><span>\u914D\u8272\uFF08\u5355\u4E3B\u8272\u81EA\u52A8\u7B97\u526F\u8272\uFF09</span></div>
      <div class="pl-preset-grid">${colorChipsHtml}</div>

      <div class="pl-color-pair" data-pl="customColors">
        <div class="pl-color-box">
          <span>AI</span>
          <span class="pl-color-swatches">
            <input type="color" data-pl-color="aiColor" title="AI \u4E3B\u8272" />
            <span class="pl-auto-swatch" data-pl="aiAutoSwatch" title="\u81EA\u52A8\u6D3E\u751F\u526F\u8272"></span>
          </span>
        </div>
        <div class="pl-color-box">
          <span>\u4EBA</span>
          <span class="pl-color-swatches">
            <input type="color" data-pl-color="humanColor" title="\u4EBA\u7C7B\u4E3B\u8272" />
            <span class="pl-auto-swatch" data-pl="humanAutoSwatch" title="\u81EA\u52A8\u6D3E\u751F\u526F\u8272"></span>
          </span>
        </div>
      </div>

      <div class="pl-btn-group" data-pl="harmonyGroup">
        <button type="button" class="pl-seg" data-pl-harmony="analogous">\u90BB\u8FD1\u67D4\u548C\u6E10\u53D8</button>
        <button type="button" class="pl-seg" data-pl-harmony="complementary">\u8D5B\u535A\u649E\u8272</button>
      </div>

      <div class="pl-divider"></div>
      <div class="pl-sec-title"><span>\u7C92\u5B50\u7CBE\u7EC6\u53C2\u6570</span></div>

      <div class="pl-btn-group">
        <button type="button" class="pl-seg" data-pl-shape="dot">\u7EC6\u5706\u70B9</button>
        <button type="button" class="pl-seg" data-pl-shape="spark">\u5FAE\u661F\u706B\u82B1</button>
        <button type="button" class="pl-seg" data-pl-shape="pixel">\u7EC6\u50CF\u7D20\u5757</button>
      </div>

      <div class="pl-slider-row">
        <div class="pl-slider-head"><span>\u7C92\u5B50\u5927\u5C0F</span><span data-pl-val="particleSize">1.6px</span></div>
        <input type="range" min="0.8" max="5.0" step="0.1" data-pl-range="particleSize" />
      </div>
      <div class="pl-slider-row">
        <div class="pl-slider-head"><span>\u5355\u6B21\u6570\u91CF</span><span data-pl-val="particleCount">10</span></div>
        <input type="range" min="1" max="24" step="1" data-pl-range="particleCount" />
      </div>
      <div class="pl-slider-row">
        <div class="pl-slider-head"><span>\u7206\u88C2\u901F\u5EA6</span><span data-pl-val="particleSpeed">1.0x</span></div>
        <input type="range" min="0.4" max="2.0" step="0.1" data-pl-range="particleSpeed" />
      </div>
      <div class="pl-slider-row">
        <div class="pl-slider-head"><span>\u5F39\u6027\u53CD\u5F39</span><span data-pl-val="particleBounce">64%</span></div>
        <input type="range" min="0" max="0.9" step="0.04" data-pl-range="particleBounce" />
      </div>
      <div class="pl-slider-row">
        <div class="pl-slider-head"><span>\u5B58\u6D3B\u65F6\u95F4</span><span data-pl-val="particleLifeMs">780ms</span></div>
        <input type="range" min="280" max="1500" step="40" data-pl-range="particleLifeMs" />
      </div>

      <div class="pl-divider"></div>
      <div class="pl-sec-title"><span>\u8D77\u71C3\u95E8\u69DB\u4E0E\u53CD\u9988</span></div>

      <div class="pl-slider-row">
        <div class="pl-slider-head"><span>\u4E00\u5B9A\u5A01\u529B\u8D77\u71C3\u9608\u503C</span><span data-pl-val="someThreshold">20x</span></div>
        <input type="range" min="0" max="60" step="2" data-pl-range="someThreshold" />
      </div>
      <div class="pl-slider-row">
        <div class="pl-slider-head"><span>\u8FDE\u51FB\u8D85\u65F6</span><span data-pl-val="comboTimeoutSec">3.2s</span></div>
        <input type="range" min="1.5" max="8.0" step="0.1" data-pl-range="comboTimeoutSec" />
      </div>

      <label class="pl-check-row"><span>\u8D85\u7EA7\u5A01\u529B\u753B\u9762\u5FAE\u9707</span><input type="checkbox" data-pl-check="shakeEnabled" /></label>
      <div class="pl-slider-row">
        <div class="pl-slider-head"><span>\u9707\u52A8\u5E45\u5EA6</span><span data-pl-val="shakeMaxPx">2.8px</span></div>
        <input type="range" min="0.5" max="6.0" step="0.5" data-pl-range="shakeMaxPx" />
      </div>

      <label class="pl-check-row"><span>WebAudio \u5408\u6210\u97F3\u6548</span><input type="checkbox" data-pl-check="soundEnabled" /></label>
      <div class="pl-slider-row">
        <div class="pl-slider-head"><span>\u97F3\u6548\u97F3\u91CF</span><span data-pl-val="soundVolume">8%</span></div>
        <input type="range" min="0.01" max="0.25" step="0.01" data-pl-range="soundVolume" />
      </div>

      <div class="pl-divider"></div>
      <div class="pl-sec-title"><span>COMBO \u6D6E\u5B57\u4F4D\u7F6E\uFF08\u804A\u5929\u533A\u5185\u81EA\u52A8\u907F\u8BA9\uFF09</span></div>
      <div class="pl-btn-group">
        <button type="button" class="pl-seg" data-pl-pos="bottom-right">\u53F3\u4E0B</button>
        <button type="button" class="pl-seg" data-pl-pos="top-right">\u53F3\u4E0A</button>
        <button type="button" class="pl-seg" data-pl-pos="bottom-left">\u5DE6\u4E0B</button>
        <button type="button" class="pl-seg" data-pl-pos="top-left">\u5DE6\u4E0A</button>
      </div>

      <div class="pl-btn-group" style="margin-top:2px;">
        <button type="button" class="pl-seg" data-pl="testAiBtn">\u8BD5\u653E AI</button>
        <button type="button" class="pl-seg" data-pl="testHumanBtn">\u8BD5\u653E\u6253\u5B57</button>
        <button type="button" class="pl-seg" data-pl="resetBtn">\u6062\u590D\u9ED8\u8BA4</button>
      </div>
    `;
    this._bindDrawerEvents(drawer);
    host.appendChild(root);
    host.appendChild(drawer);
    this.root = root;
    this.drawerEl = drawer;
    window.addEventListener("resize", this._onResize, { passive: true });
    document.addEventListener("pointerdown", this._onDocPointerDown, true);
    document.addEventListener("keydown", this._onDocKeyDown, true);
    this._syncControls();
    this.repositionFloat();
  }
  _wrapClass() {
    const pos = this.config.hudPosition || "bottom-right";
    const align = pos.endsWith("left") ? "pl-align-left" : "pl-align-right";
    return `pl-float-wrap ${align}${this.scoped ? " pl-scoped" : ""}`;
  }
  /**
   * Align the click-through floating COMBO safely inside the center chat area
   * (avoiding left sidebar, right sidebar, top bar, and bottom composer card).
   */
  repositionFloat() {
    if (!this.root || this.scoped || typeof window === "undefined") return;
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const bounds = this.getSafeBounds ? this.getSafeBounds() : { left: 16, right: vw - 16, top: 52, bottom: vh - 20 };
    const pos = this.config.hudPosition || "bottom-right";
    const padX = 18;
    const padY = 14;
    this.root.style.left = "auto";
    this.root.style.right = "auto";
    this.root.style.top = "auto";
    this.root.style.bottom = "auto";
    if (pos.endsWith("left")) {
      this.root.style.left = `${Math.max(12, Math.round(bounds.left + padX))}px`;
    } else {
      this.root.style.right = `${Math.max(12, Math.round(vw - bounds.right + padX))}px`;
    }
    if (pos.startsWith("top")) {
      this.root.style.top = `${Math.max(12, Math.round(bounds.top + padY))}px`;
    } else {
      this.root.style.bottom = `${Math.max(12, Math.round(vh - bounds.bottom + padY))}px`;
    }
  }
  /**
   * Toggle the settings popover anchored above the given trigger element (e.g. composer ⚡ button).
   * @param {HTMLElement | null} [anchorEl]
   */
  toggleDrawer(anchorEl = null) {
    if (!this.drawerEl) return;
    if (this.drawerOpen && (!anchorEl || this.anchorEl === anchorEl)) {
      this.closeDrawer();
      return;
    }
    this.anchorEl = anchorEl || this.anchorEl;
    this.drawerOpen = true;
    this._syncControls();
    this.positionDrawer();
  }
  closeDrawer() {
    if (!this.drawerOpen) return;
    this.drawerOpen = false;
    this._syncControls();
  }
  positionDrawer() {
    if (!this.drawerEl || typeof window === "undefined") return;
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const drawerW = 292;
    const margin = 12;
    if (this.anchorEl && this.anchorEl.isConnected) {
      const r = this.anchorEl.getBoundingClientRect();
      const left = Math.max(margin, Math.min(vw - drawerW - margin, r.right - drawerW));
      const bottom = Math.max(margin, Math.min(vh - 120, vh - r.top + 8));
      this.drawerEl.style.left = `${Math.round(left)}px`;
      this.drawerEl.style.right = "auto";
      this.drawerEl.style.top = "auto";
      this.drawerEl.style.bottom = `${Math.round(bottom)}px`;
    } else {
      this.drawerEl.style.left = "auto";
      this.drawerEl.style.top = "auto";
      this.drawerEl.style.right = "20px";
      this.drawerEl.style.bottom = "80px";
    }
  }
  _bindDrawerEvents(drawer) {
    drawer.addEventListener("click", (ev) => {
      const target = ev.target;
      if (!(target instanceof HTMLElement)) return;
      const role = target.getAttribute("data-pl");
      if (role === "testAiBtn") {
        this.onTestBurst("ai");
        return;
      }
      if (role === "testHumanBtn") {
        this.onTestBurst("human");
        return;
      }
      if (role === "resetBtn") {
        this.onResetDefaults();
        return;
      }
      const presetBtn = target.closest ? target.closest("[data-pl-color-preset]") : null;
      if (presetBtn) {
        const colorPreset = presetBtn.getAttribute("data-pl-color-preset");
        if (colorPreset && COLOR_PRESETS[colorPreset]) {
          this.onConfigChange({ colorPreset });
          return;
        }
      }
      const preset = target.getAttribute("data-pl-preset");
      if (preset && POWER_PRESETS[preset]) {
        this.onConfigChange({ preset });
        return;
      }
      const harmony = target.getAttribute("data-pl-harmony");
      if (harmony === "analogous" || harmony === "complementary") {
        this.onConfigChange({ colorPreset: "custom", colorHarmony: harmony });
        return;
      }
      const shape = target.getAttribute("data-pl-shape");
      if (shape === "dot" || shape === "spark" || shape === "pixel") {
        this.onConfigChange({ particleShape: shape });
        return;
      }
      const pos = target.getAttribute("data-pl-pos");
      if (pos) {
        this.onConfigChange({ hudPosition: pos });
      }
    });
    drawer.addEventListener("change", (ev) => {
      const target = ev.target;
      if (target instanceof HTMLInputElement) {
        const checkKey = target.getAttribute("data-pl-check");
        if (checkKey) {
          this.onConfigChange({ [checkKey]: target.checked });
        }
      }
    });
    drawer.addEventListener("input", (ev) => {
      const target = ev.target;
      if (!(target instanceof HTMLInputElement)) return;
      const rangeKey = target.getAttribute("data-pl-range");
      if (rangeKey) {
        this.onConfigChange({ [rangeKey]: Number(target.value) });
        return;
      }
      const colorKey = target.getAttribute("data-pl-color");
      if (colorKey) {
        this.onConfigChange({ colorPreset: "custom", [colorKey]: target.value });
      }
    });
  }
  /**
   * Briefly illuminate the floating HUD with a preview color bar (no mutation of real combo stats).
   * @param {{ mode: "ai" | "human", primary: string, secondary: string, glow: string, rainbow?: boolean }} preview
   */
  flashPreview(preview) {
    if (!this.root) return;
    this.repositionFloat();
    this.previewActive = true;
    const floatEl = this.root.querySelector('[data-pl="float"]');
    const modeText = this.root.querySelector('[data-pl="modeText"]');
    const comboEl = this.root.querySelector('[data-pl="combo"]');
    const barEl = this.root.querySelector('[data-pl="bar"]');
    const speedEl = this.root.querySelector('[data-pl="speed"]');
    if (floatEl) floatEl.classList.remove("pl-idle-hidden");
    if (modeText instanceof HTMLElement) {
      modeText.textContent = preview.mode === "human" ? "USER" : "AI";
      modeText.style.color = preview.secondary || preview.primary;
    }
    if (comboEl instanceof HTMLElement) {
      if (this.lastCombo === 0) comboEl.textContent = "PREVIEW";
      comboEl.style.color = preview.primary;
      comboEl.style.textShadow = `0 0 14px ${preview.glow}`;
    }
    if (barEl instanceof HTMLElement) {
      barEl.style.width = "100%";
      barEl.style.background = preview.rainbow ? RAINBOW_GRADIENT : `linear-gradient(90deg, ${preview.primary}, ${preview.secondary})`;
      barEl.style.boxShadow = `0 0 8px ${preview.glow}`;
    }
    if (speedEl && this.lastCombo === 0) {
      speedEl.textContent = COLOR_PRESETS[this.config.colorPreset]?.labelZh || "\u914D\u8272\u9884\u89C8";
    }
    if (this.previewTimer) clearTimeout(this.previewTimer);
    this.previewTimer = setTimeout(() => {
      this.previewActive = false;
      if (this.lastCombo === 0 && floatEl && !this.scoped) {
        floatEl.classList.add("pl-idle-hidden");
      }
    }, 1600);
  }
  /**
   * @param {Record<string, any>} config
   */
  setConfig(config) {
    this.config = { ...this.config, ...config };
    this._syncControls();
    this.repositionFloat();
  }
  _syncControls() {
    if (!this.root || !this.drawerEl) return;
    this.root.className = this._wrapClass();
    const aiResolved = resolveModeColors("ai", this.config);
    const humanResolved = resolveModeColors("human", this.config);
    this.root.style.setProperty("--pl-accent", aiResolved.primary);
    this.drawerEl.style.setProperty("--pl-accent", aiResolved.primary);
    this.drawerEl.classList.toggle("pl-open", this.drawerOpen);
    this.drawerEl.querySelectorAll("[data-pl-preset]").forEach((el) => {
      el.classList.toggle("pl-active", el.getAttribute("data-pl-preset") === this.config.preset);
    });
    this.drawerEl.querySelectorAll("[data-pl-color-preset]").forEach((el) => {
      el.classList.toggle("pl-active", el.getAttribute("data-pl-color-preset") === this.config.colorPreset);
    });
    this.drawerEl.querySelectorAll("[data-pl-harmony]").forEach((el) => {
      el.classList.toggle("pl-active", el.getAttribute("data-pl-harmony") === this.config.colorHarmony);
    });
    this.drawerEl.querySelectorAll("[data-pl-shape]").forEach((el) => {
      el.classList.toggle("pl-active", el.getAttribute("data-pl-shape") === this.config.particleShape);
    });
    this.drawerEl.querySelectorAll("[data-pl-pos]").forEach((el) => {
      el.classList.toggle("pl-active", el.getAttribute("data-pl-pos") === this.config.hudPosition);
    });
    this.drawerEl.querySelectorAll("[data-pl-check]").forEach((el) => {
      if (el instanceof HTMLInputElement) {
        el.checked = Boolean(this.config[el.getAttribute("data-pl-check")]);
      }
    });
    this.drawerEl.querySelectorAll("[data-pl-range]").forEach((el) => {
      if (el instanceof HTMLInputElement) {
        const key = el.getAttribute("data-pl-range");
        el.value = String(this.config[key]);
      }
    });
    this.drawerEl.querySelectorAll("[data-pl-color]").forEach((el) => {
      if (el instanceof HTMLInputElement) {
        const key = el.getAttribute("data-pl-color");
        const resolvedPrimary = key === "humanColor" ? humanResolved.primary : aiResolved.primary;
        el.value = /^#[0-9a-fA-F]{6}$/.test(resolvedPrimary) ? resolvedPrimary : String(this.config[key] || "#38bdf8");
      }
    });
    const setVal = (k, txt) => {
      const el = this.drawerEl?.querySelector(`[data-pl-val="${k}"]`);
      if (el) el.textContent = txt;
    };
    setVal("particleSize", `${Number(this.config.particleSize).toFixed(1)}px`);
    setVal("particleCount", String(this.config.particleCount));
    setVal("particleSpeed", `${Number(this.config.particleSpeed).toFixed(1)}x`);
    setVal("particleBounce", `${Math.round(Number(this.config.particleBounce) * 100)}%`);
    setVal("particleLifeMs", `${this.config.particleLifeMs}ms`);
    setVal("someThreshold", `${this.config.someThreshold}x`);
    setVal("comboTimeoutSec", `${Number(this.config.comboTimeoutSec).toFixed(1)}s`);
    setVal("shakeMaxPx", `${Number(this.config.shakeMaxPx).toFixed(1)}px`);
    setVal("soundVolume", `${Math.round(Number(this.config.soundVolume) * 100)}%`);
    const aiSw = this.drawerEl.querySelector('[data-pl="aiAutoSwatch"]');
    const humanSw = this.drawerEl.querySelector('[data-pl="humanAutoSwatch"]');
    if (aiSw instanceof HTMLElement) {
      aiSw.style.background = aiResolved.rainbow ? RAINBOW_GRADIENT : aiResolved.secondary;
      aiSw.title = aiResolved.rainbow ? "\u6781\u5149\u5F69\u8679\u81EA\u52A8\u8F6E\u8F6C" : `\u81EA\u52A8\u6D3E\u751F\u526F\u8272 ${aiResolved.secondary}`;
    }
    if (humanSw instanceof HTMLElement) {
      humanSw.style.background = humanResolved.rainbow ? RAINBOW_GRADIENT : humanResolved.secondary;
      humanSw.title = humanResolved.rainbow ? "\u6781\u5149\u5F69\u8679\u81EA\u52A8\u8F6E\u8F6C" : `\u81EA\u52A8\u6D3E\u751F\u526F\u8272 ${humanResolved.secondary}`;
    }
  }
  /**
   * Render latest FSM snapshot into minimal transparent Colab floating text.
   * @param {any} snap
   */
  render(snap) {
    if (!this.root) return;
    if (this.previewActive && snap.combo === 0) return;
    const now = Date.now();
    if (snap.combo > 0 && now - this._lastBoundsCheckAt > 450) {
      this._lastBoundsCheckAt = now;
      this.repositionFloat();
    }
    const floatEl = this.root.querySelector('[data-pl="float"]');
    const modeText = this.root.querySelector('[data-pl="modeText"]');
    const comboEl = this.root.querySelector('[data-pl="combo"]');
    const barEl = this.root.querySelector('[data-pl="bar"]');
    const speedEl = this.root.querySelector('[data-pl="speed"]');
    const isOff = snap.enabled === false || snap.preset === "off";
    const idleFade = !this.scoped && (isOff || snap.combo === 0);
    if (floatEl) floatEl.classList.toggle("pl-idle-hidden", idleFade);
    if (modeText instanceof HTMLElement) {
      modeText.textContent = snap.mode === "human" ? "USER" : "AI";
      modeText.style.color = snap.secondary || snap.primary;
    }
    if (comboEl instanceof HTMLElement) {
      if (snap.combo > 0) {
        comboEl.textContent = String(snap.combo);
      }
      comboEl.style.color = snap.primary;
      comboEl.style.textShadow = snap.sparksAllowed && snap.combo > 0 ? `0 0 14px ${snap.glow}` : "0 1px 4px rgba(0,0,0,0.4)";
      if (snap.combo > this.lastCombo) {
        const tilt = ((Math.random() - 0.5) * 16).toFixed(1);
        const jump = (1.2 + Math.min(0.18, snap.level * 0.04)).toFixed(2);
        comboEl.style.transform = `translateY(-5px) scale(${jump}) rotate(${tilt}deg)`;
        if (this.popTimer) clearTimeout(this.popTimer);
        this.popTimer = setTimeout(() => {
          comboEl.style.transform = "translateY(0) scale(1) rotate(0deg)";
        }, 75);
      }
      this.lastCombo = snap.combo;
    }
    if (barEl instanceof HTMLElement) {
      const pct = Math.max(0, Math.min(100, (snap.comboTimeLeftRatio ?? 0) * 100));
      barEl.style.width = `${pct.toFixed(1)}%`;
      barEl.style.background = snap.rainbow ? RAINBOW_GRADIENT : `linear-gradient(90deg, ${snap.primary}, ${snap.secondary})`;
      barEl.style.boxShadow = snap.sparksAllowed ? `0 0 8px ${snap.glow}` : "none";
    }
    if (speedEl) {
      const sparkHint = snap.preset === "some" && !snap.sparksAllowed && snap.combo > 0 ? ` \xB7 ${snap.combo}/${snap.someThreshold}` : "";
      speedEl.textContent = `${snap.charsPerSec.toFixed(0)} \u5B57/s \xB7 ${snap.tokensPerSec.toFixed(0)} tok/s${sparkHint}`;
    }
  }
  destroy() {
    if (this.popTimer) {
      clearTimeout(this.popTimer);
      this.popTimer = 0;
    }
    if (this.previewTimer) {
      clearTimeout(this.previewTimer);
      this.previewTimer = 0;
    }
    if (typeof window !== "undefined") {
      window.removeEventListener("resize", this._onResize);
    }
    if (typeof document !== "undefined") {
      document.removeEventListener("pointerdown", this._onDocPointerDown, true);
      document.removeEventListener("keydown", this._onDocKeyDown, true);
    }
    if (this.root && this.root.parentNode) {
      this.root.parentNode.removeChild(this.root);
    }
    if (this.drawerEl && this.drawerEl.parentNode) {
      this.drawerEl.parentNode.removeChild(this.drawerEl);
    }
    if (this.styleEl && this.styleEl.parentNode) {
      this.styleEl.parentNode.removeChild(this.styleEl);
    }
    this.root = null;
    this.drawerEl = null;
    this.anchorEl = null;
    this.styleEl = null;
  }
};

// ../../packages/core/src/index.js
var DEFAULT_CONFIG = Object.freeze({
  enabled: true,
  preset: "some",
  aiEnabled: true,
  humanEnabled: true,
  // Color harmony (pick 1 primary -> auto-derived secondary)
  colorPreset: "dual",
  aiColor: "#38bdf8",
  humanColor: "#fb923c",
  colorHarmony: "analogous",
  // Delicate yet explosive & bouncy Colab particle defaults
  particleSize: 1.6,
  particleCount: 10,
  particleSpeed: 1,
  particleBounce: 0.64,
  particleLifeMs: 780,
  particleShape: "dot",
  // Colab faithful threshold & combo timeout
  someThreshold: 20,
  comboTimeoutSec: 3.2,
  // Shake & sound
  shakeEnabled: true,
  shakeMaxPx: 2.8,
  soundEnabled: false,
  soundVolume: 0.08,
  // HUD
  hudVisible: true,
  hudPosition: "bottom-right"
});
var PowerLevelEngine = class {
  /**
   * @param {{
   *   storageKey?: string,
   *   particleContainer?: HTMLElement,
   *   hudContainer?: HTMLElement,
   *   scoped?: boolean,
   *   getShakeTarget?: () => HTMLElement | null,
   *   initialConfig?: Partial<typeof DEFAULT_CONFIG>,
   * }} [options]
   */
  constructor(options = {}) {
    this.storageKey = options.storageKey || "power-level:config:v3";
    this.config = this._loadConfig(options.initialConfig);
    this.listeners = /* @__PURE__ */ new Set();
    this.fsm = new PowerFSM(this.config);
    this.particles = new ParticleOverlay({
      container: options.particleContainer,
      scoped: options.scoped
    });
    this.shake = new ShakeController({
      getTarget: options.getShakeTarget,
      enabled: this.config.shakeEnabled,
      maxPx: this.config.shakeMaxPx
    });
    this.sound = new SoundSynth({
      enabled: this.config.soundEnabled,
      volume: this.config.soundVolume
    });
    this.hud = new PowerHud({
      container: options.hudContainer,
      scoped: options.scoped,
      getSafeBounds: options.getSafeBounds,
      initialConfig: this.config,
      onConfigChange: (patch) => this.updateConfig(patch),
      onTestBurst: (mode) => this.triggerTestBurst(mode),
      onResetDefaults: () => this.resetDefaults()
    });
    this.tickInterval = 0;
    this.mounted = false;
    this._lastTickSig = "";
    this._previewThrottleAt = 0;
  }
  _loadConfig(overrides = {}) {
    let saved = {};
    try {
      if (typeof localStorage !== "undefined") {
        const raw = localStorage.getItem(this.storageKey);
        if (raw) saved = JSON.parse(raw);
      }
    } catch {
      saved = {};
    }
    return { ...DEFAULT_CONFIG, ...saved, ...overrides };
  }
  _saveConfig() {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(this.storageKey, JSON.stringify(this.config));
      }
    } catch {
    }
  }
  _tickSignature(snap) {
    const barBucket = Math.round((snap.comboTimeLeftRatio ?? 0) * 100);
    return `${snap.enabled}|${snap.preset}|${snap.mode}|${snap.combo}|${snap.charsPerSec}|${barBucket}|${snap.primary}|${snap.secondary}`;
  }
  mount() {
    if (this.mounted) return;
    this.mounted = true;
    this.particles.mount();
    if (this.config.hudVisible) {
      this.hud.mount();
      this.hud.render(this.fsm.snapshot());
    }
    if (typeof setInterval !== "undefined") {
      this.tickInterval = setInterval(() => {
        const snap = this.fsm.snapshot();
        const sig = this._tickSignature(snap);
        if (sig === this._lastTickSig) return;
        this._lastTickSig = sig;
        if (this.config.hudVisible) this.hud.render(snap);
        this._notify(snap);
      }, 90);
    }
  }
  resetDefaults() {
    this.updateConfig({ ...DEFAULT_CONFIG });
  }
  /**
   * Pure visual preview burst — NEVER mutates user's saved enabled/preset settings or real combo stats.
   * @param {"ai" | "human" | "both"} [mode]
   */
  triggerTestBurst(mode) {
    const targetMode = mode || this.fsm.activeMode || "ai";
    const w = this.particles.width || (typeof window !== "undefined" ? window.innerWidth : 400);
    const h3 = this.particles.height || (typeof window !== "undefined" ? window.innerHeight : 300);
    const modes = targetMode === "both" ? ["ai", "human"] : [targetMode];
    modes.forEach((m, idx) => {
      const colors = resolveModeColors(m, this.config);
      const offsetX = modes.length === 2 ? idx === 0 ? -55 : 55 : 0;
      const x = Math.max(40, Math.min(w - 40, w * 0.5 + offsetX));
      const y = Math.max(60, Math.min(h3 - 80, h3 * 0.45));
      this.particles.burst({
        x,
        y,
        floorY: Math.min(h3 - 6, y + 120),
        mode: m,
        level: 3,
        palette: colors.palette,
        rainbow: colors.rainbow,
        scale: 1.15,
        levelUp: true,
        particleSize: this.config.particleSize,
        particleCount: this.config.particleCount,
        particleSpeed: this.config.particleSpeed,
        particleBounce: this.config.particleBounce,
        particleLifeMs: this.config.particleLifeMs,
        particleShape: this.config.particleShape
      });
    });
    if (this.config.shakeEnabled && this.config.preset === "many") {
      this.shake.trigger(3, 0.9);
    }
    if (this.config.soundEnabled) {
      this.sound.playLevelUp(modes[0], 3);
    }
    if (this.mounted && this.config.hudVisible) {
      const previewMode = modes[0];
      const colors = resolveModeColors(previewMode, this.config);
      this.hud.flashPreview({
        mode: previewMode,
        primary: colors.primary,
        secondary: colors.secondary,
        glow: colors.glow,
        rainbow: colors.rainbow
      });
    }
  }
  /**
   * @param {Partial<typeof DEFAULT_CONFIG>} patch
   */
  updateConfig(patch) {
    const nextPatch = { ...patch };
    if (nextPatch.colorPreset && nextPatch.colorPreset !== "custom" && COLOR_PRESETS[nextPatch.colorPreset]) {
      const preset = COLOR_PRESETS[nextPatch.colorPreset];
      if (!preset.followText && !preset.rainbow) {
        if (nextPatch.aiColor === void 0) nextPatch.aiColor = preset.aiColor;
        if (nextPatch.humanColor === void 0) nextPatch.humanColor = preset.humanColor;
        if (nextPatch.colorHarmony === void 0) nextPatch.colorHarmony = preset.harmony;
      }
    }
    this.config = { ...this.config, ...nextPatch };
    this.fsm.enabled = Boolean(this.config.enabled);
    this.fsm.setPreset(this.config.preset);
    this.fsm.aiEnabled = Boolean(this.config.aiEnabled);
    this.fsm.humanEnabled = Boolean(this.config.humanEnabled);
    this.fsm.someThreshold = Number(this.config.someThreshold);
    this.fsm.comboTimeoutSec = Number(this.config.comboTimeoutSec);
    this.fsm.updateColorConfig({
      colorPreset: this.config.colorPreset,
      aiColor: this.config.aiColor,
      humanColor: this.config.humanColor,
      colorHarmony: this.config.colorHarmony
    });
    this.shake.enabled = Boolean(this.config.shakeEnabled);
    this.shake.maxPx = Number(this.config.shakeMaxPx);
    if (!this.config.shakeEnabled) this.shake.reset();
    this.sound.enabled = Boolean(this.config.soundEnabled);
    this.sound.volume = Number(this.config.soundVolume);
    const snap = this.fsm.snapshot();
    this._lastTickSig = this._tickSignature(snap);
    if (this.mounted) {
      if (this.config.hudVisible && !this.hud.root) {
        this.hud.mount();
      } else if (!this.config.hudVisible && this.hud.root) {
        this.hud.destroy();
      }
      this.hud.setConfig(this.config);
      this.hud.render(snap);
      const colorChanged = patch.colorPreset !== void 0 || patch.aiColor !== void 0 || patch.humanColor !== void 0 || patch.colorHarmony !== void 0;
      if (colorChanged) {
        const now = Date.now();
        if (now - this._previewThrottleAt > 140) {
          this._previewThrottleAt = now;
          const previewMode = patch.aiColor !== void 0 && patch.humanColor === void 0 ? "ai" : patch.humanColor !== void 0 && patch.aiColor === void 0 ? "human" : "both";
          this.triggerTestBurst(previewMode);
        }
      }
    }
    this._saveConfig();
    this._notify(snap);
  }
  /**
   * Emit an AI streaming or human typing delta.
   * @param {{ mode: "ai" | "human", chars: number, x?: number, y?: number, floorY?: number, sampleText?: string, forceSparks?: boolean }} event
   */
  emit(event) {
    const res = this.fsm.emit(event.mode, event.chars, Date.now(), event.sampleText);
    if (!res) return null;
    const x = typeof event.x === "number" && Number.isFinite(event.x) ? event.x : (this.particles.width || 300) * 0.5;
    const y = typeof event.y === "number" && Number.isFinite(event.y) ? event.y : (this.particles.height || 300) * 0.5;
    if (res.sparksAllowed || event.forceSparks) {
      this.particles.burst({
        x,
        y,
        floorY: event.floorY,
        mode: res.mode,
        level: res.level,
        palette: res.palette,
        rainbow: res.rainbow,
        scale: res.presetMeta.particleScale,
        levelUp: res.levelUp,
        particleSize: this.config.particleSize,
        particleCount: this.config.particleCount,
        particleSpeed: this.config.particleSpeed,
        particleBounce: this.config.particleBounce,
        particleLifeMs: this.config.particleLifeMs,
        particleShape: this.config.particleShape
      });
    }
    if (res.shakeAllowed && (res.sparksAllowed || event.forceSparks)) {
      this.shake.trigger(res.level, res.presetMeta.shakeScale);
    }
    if (res.levelUp && res.sparksAllowed) {
      this.sound.playLevelUp(res.mode, res.level);
    } else if (res.sparksAllowed) {
      this.sound.playTick(res.mode, res.level);
    }
    this._lastTickSig = this._tickSignature(res);
    if (this.config.hudVisible) {
      this.hud.render(res);
    }
    this._notify(res);
    return res;
  }
  /**
   * @param {(snap: any, config: any) => void} fn
   */
  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  _notify(snap) {
    for (const fn of this.listeners) {
      try {
        fn(snap, this.config);
      } catch {
      }
    }
  }
  destroy() {
    if (this.tickInterval) {
      clearInterval(this.tickInterval);
      this.tickInterval = 0;
    }
    this.particles.destroy();
    this.shake.destroy();
    this.sound.destroy();
    this.hud.destroy();
    this.listeners.clear();
    this.mounted = false;
  }
};

// src/ai-observer.js
var IGNORED_TAGS = /* @__PURE__ */ new Set([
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
  "MENU"
]);
var IGNORED_ROLES = /* @__PURE__ */ new Set([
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
  "button"
]);
var HISTORY_JUMP_THRESHOLD = 240;
var NAV_GRACE_MS = 900;
var StreamingCadenceGate = class {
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
};
function isIgnoredNode(node) {
  let cur = node;
  while (cur) {
    if (cur.nodeType === 1) {
      const el = (
        /** @type {HTMLElement} */
        cur
      );
      if (IGNORED_TAGS.has(el.tagName)) return true;
      if (el.isContentEditable) return true;
      if (el.dataset && (el.dataset.powerLevelHud || el.dataset.powerLevelCanvas || el.dataset.powerLevelSettings || el.dataset.powerLevelInternal)) {
        return true;
      }
      const role = el.getAttribute && el.getAttribute("role");
      if (role && IGNORED_ROLES.has(role)) return true;
    }
    cur = cur.parentNode;
  }
  return false;
}
function findLastTextNode(root) {
  if (!root) return null;
  if (root.nodeType === 3) {
    return root.nodeValue && root.nodeValue.trim().length > 0 ? (
      /** @type {Text} */
      root
    ) : null;
  }
  const children = root.childNodes;
  if (!children || children.length === 0) return null;
  for (let i = children.length - 1; i >= 0; i--) {
    const found = findLastTextNode(children[i]);
    if (found) return found;
  }
  return null;
}
function getEndRect(textNode) {
  if (!textNode || typeof document === "undefined" || !textNode.nodeValue) return null;
  const len = textNode.nodeValue.length;
  if (len === 0) return null;
  try {
    const range = document.createRange();
    range.setStart(textNode, Math.max(0, len - 1));
    range.setEnd(textNode, len);
    const rect = range.getBoundingClientRect();
    if (rect && rect.width >= 0 && rect.height > 0 && rect.right > 0 && rect.bottom > 0 && rect.top < window.innerHeight) {
      return { x: rect.right, y: rect.top + rect.height * 0.5 };
    }
  } catch {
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
var AiStreamObserver = class {
  /**
   * @param {(payload: { chars: number, sampleText: string, x?: number, y?: number }) => void} onDelta
   * @param {{ canStream?: () => boolean }} [options]
   */
  constructor(onDelta, options = {}) {
    this.onDelta = onDelta;
    this.canStream = options.canStream || (() => true);
    this.observer = null;
    this.cadence = new StreamingCadenceGate();
    this.mutedUntil = 0;
    this.lastHref = typeof location !== "undefined" ? location.href : "";
    this.pendingChars = 0;
    this.pendingSample = "";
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
    this.muteTemporarily(1200);
    window.addEventListener("popstate", this._onNav);
    window.addEventListener("hashchange", this._onNav);
    this.observer = new MutationObserver((records) => {
      if (typeof location !== "undefined" && location.href !== this.lastHref) {
        this.lastHref = location.href;
        this.muteTemporarily(NAV_GRACE_MS);
        return;
      }
      if (Date.now() < this.mutedUntil) return;
      if (!this.canStream()) {
        this.cadence.reset();
        return;
      }
      const mainEl = document.querySelector("main");
      let batchChars = 0;
      let batchSample = "";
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
            lastTextNode = /** @type {Text} */
            target;
          }
        } else if (rec.type === "childList" && rec.addedNodes.length > 0) {
          if (isIgnoredNode(target)) continue;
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
            y: coords?.y
          });
        });
      }
    });
    this.observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      characterDataOldValue: true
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
};

// src/human-observer.js
var IGNORED_KEYS = /* @__PURE__ */ new Set([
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
  "AudioVolumeMute"
]);
var MIRROR_STYLE_PROPS = [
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
  "wordBreak"
];
function isTypingKeydown(ev) {
  if (!ev) return false;
  const key = ev.key || "";
  if (IGNORED_KEYS.has(key)) return false;
  if (/^F\d{1,2}$/.test(key)) return false;
  if ((ev.ctrlKey || ev.altKey || ev.metaKey) && key !== "Process" && ev.keyCode !== 229) {
    return false;
  }
  return true;
}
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
var sharedMirror = null;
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
function hasEditableText(el) {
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
    marker.textContent = "\u200B";
    mirror.appendChild(marker);
    const markerLeft = marker.offsetLeft;
    const markerTop = marker.offsetTop;
    const markerHeight = marker.offsetHeight || parseFloat(style.lineHeight) || parseFloat(style.fontSize) || 16;
    const x = Math.max(rect.left + 4, Math.min(rect.right - 4, rect.left + borderLeft + markerLeft - el.scrollLeft));
    const y = Math.max(
      rect.top + 4,
      Math.min(rect.bottom - 4, rect.top + borderTop + markerTop - el.scrollTop + markerHeight * 0.5)
    );
    return { x, y };
  } catch {
    return { x: rect.left + 16, y: rect.top + 18 };
  }
}
function findLastTextNode2(node) {
  if (!node) return null;
  if (node.nodeType === 3) {
    return node.nodeValue && node.nodeValue.length > 0 ? (
      /** @type {Text} */
      node
    ) : null;
  }
  const kids = node.childNodes;
  if (!kids || kids.length === 0) return null;
  for (let i = kids.length - 1; i >= 0; i--) {
    const found = findLastTextNode2(kids[i]);
    if (found) return found;
  }
  return null;
}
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
function getContentEditableCaretCoords(el) {
  try {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      const range = sel.getRangeAt(0).cloneRange();
      range.collapse(false);
      const direct = readValidRect(range);
      if (direct) {
        return { x: direct.right || direct.left, y: direct.top + (direct.height || 16) * 0.5 };
      }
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
      if (container && container.nodeType === 1) {
        const elem = (
          /** @type {HTMLElement} */
          container
        );
        const prevChild = offset > 0 ? elem.childNodes[offset - 1] : null;
        const lastText = findLastTextNode2(prevChild) || findLastTextNode2(elem);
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
        const elemRect = elem.getBoundingClientRect();
        if (elemRect && elemRect.height > 0) {
          const cs2 = window.getComputedStyle(elem);
          const padLeft2 = parseFloat(cs2.paddingLeft) || 0;
          return { x: elemRect.left + padLeft2 + 2, y: elemRect.top + elemRect.height * 0.5 };
        }
      }
    }
  } catch {
  }
  const rect = el.getBoundingClientRect();
  const cs = typeof window !== "undefined" ? window.getComputedStyle(el) : null;
  const padLeft = cs ? parseFloat(cs.paddingLeft) || 12 : 12;
  return { x: rect.left + padLeft + 4, y: rect.top + Math.min(rect.height * 0.5, 22) };
}
var HumanInputObserver = class {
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
      if (ev.key === "Backspace" || ev.key === "Delete") {
        if (!hasEditableText(el)) return;
        this._emitForElement(el, 1, sample);
        return;
      }
      if (ev.key === "Enter" && !ev.shiftKey) {
        if (!hasEditableText(el)) return;
        this._emitForElement(el, 1, "\n");
        return;
      }
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(() => {
          if (!this.started) return;
          this._emitForElement(el, 1, sample);
        });
      } else {
        this._emitForElement(el, 1, sample);
      }
    };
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
    const floorY = elRect && typeof window !== "undefined" ? Math.min(window.innerHeight - 6, Math.max((coords?.y ?? elRect.top) + 38, elRect.bottom + 14)) : void 0;
    this.onInput({
      chars,
      sampleText,
      x: coords?.x,
      y: coords?.y,
      floorY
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
};

// src/session-gate.js
var ACTIVE_STATUS_RE = /^(running|streaming|generating|thinking|working|busy|pending|in[_-]?progress|responding|active|executing)$/i;
var IDLE_STATUS_RE = /^(idle|ready|completed|complete|stopped|done|finished|error|failed|aborted|cancelled|canceled|paused|waiting)$/i;
function classifySessionState(sess) {
  if (!sess || typeof sess !== "object") return "unknown";
  const containers = [sess, sess.projectionValues, sess.state, sess.statusInfo].filter(
    (c) => c && typeof c === "object"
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
    if (obj.isStreaming === false || obj.streaming === false || obj.isRunning === false || obj.running === false || obj.isGenerating === false) {
      return "idle";
    }
  }
  return "unknown";
}
var SessionGate = class {
  /**
   * @param {{ onSessionSwitch?: (sessionId: string) => void }} [options]
   */
  constructor(options = {}) {
    this.onSessionSwitch = options.onSessionSwitch || (() => {
    });
    this.host = null;
    this.lastSessionId = "";
    this.state = "unknown";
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
      }
    }
    this.unsubs = [];
    this.host = null;
    this.state = "unknown";
  }
};

// src/settings-view.js
var React = __toESM(require("react"), 1);
var h = React.createElement;
var RAINBOW_GRADIENT2 = "linear-gradient(90deg, #38bdf8, #c084fc, #f472b6, #facc15, #4ade80)";
function PowerSettingsView({ engine, view }) {
  const [state, setState] = React.useState(() => ({
    config: { ...engine.config },
    snap: engine.fsm.snapshot()
  }));
  React.useEffect(() => {
    return engine.subscribe((snap2, config2) => {
      setState({ config: { ...config2 }, snap: snap2 });
    });
  }, [engine]);
  if (view === "summary") {
    const presetLabel = !state.config.enabled ? "\u5DF2\u5173\u95ED" : POWER_PRESETS[state.config.preset]?.labelZh || state.config.preset;
    return h("span", null, `\u5A01\u529B\u7B49\u7EA7 \xB7 ${presetLabel}`);
  }
  const { config, snap } = state;
  const aiResolved = resolveModeColors("ai", config);
  const humanResolved = resolveModeColors("human", config);
  const accent = aiResolved.primary;
  const sectionTitle = (txt) => h("div", { style: { fontSize: "12px", fontWeight: 700, opacity: 0.72, marginTop: "4px" } }, txt);
  const toggleRow = (label, desc, checked, onChange) => h(
    "label",
    {
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "8px 12px",
        borderRadius: "10px",
        background: "rgba(148, 163, 184, 0.08)",
        cursor: "pointer",
        gap: "12px"
      }
    },
    h(
      "div",
      null,
      h("div", { style: { fontSize: "13px", fontWeight: 600 } }, label),
      desc ? h("div", { style: { fontSize: "11.5px", opacity: 0.7, marginTop: "2px" } }, desc) : null
    ),
    h("input", {
      type: "checkbox",
      checked: Boolean(checked),
      onChange: (e) => onChange(e.target.checked),
      style: { width: "16px", height: "16px", cursor: "pointer" }
    })
  );
  const sliderRow = (label, valueText, value, min, max, step, onChange) => h(
    "div",
    {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: "4px",
        padding: "8px 12px",
        borderRadius: "10px",
        background: "rgba(148, 163, 184, 0.06)"
      }
    },
    h(
      "div",
      { style: { display: "flex", justifyContent: "space-between", fontSize: "12px" } },
      h("span", null, label),
      h("span", { style: { fontVariantNumeric: "tabular-nums", opacity: 0.85 } }, valueText)
    ),
    h("input", {
      type: "range",
      min,
      max,
      step,
      value,
      onChange: (e) => onChange(Number(e.target.value)),
      style: { width: "100%", cursor: "pointer" }
    })
  );
  const segGroup = (items, activeId, onPick) => h(
    "div",
    { style: { display: "flex", gap: "6px" } },
    items.map((item) => {
      const active = activeId === item.id;
      return h(
        "button",
        {
          key: item.id,
          type: "button",
          onClick: () => onPick(item.id),
          style: {
            flex: 1,
            padding: "7px 10px",
            borderRadius: "8px",
            border: active ? `1px solid ${accent}` : "1px solid rgba(148, 163, 184, 0.25)",
            background: active ? "rgba(148, 163, 184, 0.18)" : "transparent",
            color: "inherit",
            fontSize: "12px",
            fontWeight: active ? 700 : 500,
            cursor: "pointer"
          }
        },
        item.label
      );
    })
  );
  return h(
    "div",
    {
      "data-power-level-settings": "true",
      style: {
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        padding: "8px 4px",
        maxWidth: "560px"
      }
    },
    toggleRow(
      "\u542F\u7528 Power Level \u7279\u6548",
      "\u603B\u5F00\u5173\uFF1B\u5173\u95ED\u540E\u7ACB\u5373\u9759\u9ED8",
      config.enabled,
      (v) => engine.updateConfig({ enabled: v })
    ),
    sectionTitle("Colab \u5A01\u529B\u7B49\u7EA7\u6863\u4F4D"),
    segGroup(
      [
        { id: "off", label: "\u65E0\u5A01\u529B" },
        { id: "some", label: "\u4E00\u5B9A\u5A01\u529B\uFF08\u8FBE\u9608\u503C\u51FA\u706B\u82B1\uFF09" },
        { id: "many", label: "\u8D85\u7EA7\u5A01\u529B\uFF08\u7ACB\u523B\u51FA+\u5FAE\u9707\uFF09" }
      ],
      config.preset,
      (id) => engine.updateConfig({ preset: id })
    ),
    toggleRow(
      "AI \u5410\u5B57\u6A21\u5F0F",
      "\u4EC5\u5728\u771F\u6B63 AI \u6D41\u5F0F\u8F93\u51FA\u65F6\u89E6\u53D1\uFF0C\u81EA\u52A8\u5C4F\u853D\u5386\u53F2\u8F7D\u5165",
      config.aiEnabled,
      (v) => engine.updateConfig({ aiEnabled: v })
    ),
    toggleRow(
      "\u4EBA\u7C7B\u6253\u5B57\u6A21\u5F0F",
      "\u5728\u8F93\u5165\u6846\u6253\u5B57\u65F6\u81EA\u52A8\u5207\u6362\u4EBA\u7C7B\u8FDE\u51FB\u66F2\u7EBF\u4E0E\u4E13\u5C5E\u914D\u8272",
      config.humanEnabled,
      (v) => engine.updateConfig({ humanEnabled: v })
    ),
    sectionTitle("\u914D\u8272\u65B9\u6848\uFF08\u5355\u4E3B\u8272\u81EA\u52A8\u6D3E\u751F\u526F\u8272\uFF09"),
    h(
      "div",
      { style: { display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "6px" } },
      Object.values(COLOR_PRESETS).map((p) => {
        const active = config.colorPreset === p.id;
        return h(
          "button",
          {
            key: p.id,
            type: "button",
            onClick: () => engine.updateConfig({ colorPreset: p.id }),
            style: {
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "7px 9px",
              borderRadius: "8px",
              border: active ? `1px solid ${accent}` : "1px solid rgba(148, 163, 184, 0.25)",
              background: active ? "rgba(148, 163, 184, 0.18)" : "transparent",
              color: "inherit",
              fontSize: "12px",
              fontWeight: active ? 700 : 500,
              cursor: "pointer"
            }
          },
          h("span", {
            style: {
              width: "12px",
              height: "12px",
              borderRadius: "999px",
              background: p.preview,
              border: "1px solid rgba(255,255,255,0.35)",
              flexShrink: 0
            }
          }),
          h("span", null, p.labelZh)
        );
      })
    ),
    h(
      "div",
      { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" } },
      [
        {
          label: "AI \u4E3B\u8272 \u2192 \u81EA\u52A8\u526F\u8272",
          key: "aiColor",
          val: aiResolved.primary,
          secBg: aiResolved.rainbow ? RAINBOW_GRADIENT2 : aiResolved.secondary,
          secTitle: aiResolved.rainbow ? "\u6781\u5149\u5F69\u8679\u81EA\u52A8\u8F6E\u8F6C" : `\u81EA\u52A8\u6D3E\u751F\u526F\u8272 ${aiResolved.secondary}`
        },
        {
          label: "\u4EBA\u7C7B\u4E3B\u8272 \u2192 \u81EA\u52A8\u526F\u8272",
          key: "humanColor",
          val: humanResolved.primary,
          secBg: humanResolved.rainbow ? RAINBOW_GRADIENT2 : humanResolved.secondary,
          secTitle: humanResolved.rainbow ? "\u6781\u5149\u5F69\u8679\u81EA\u52A8\u8F6E\u8F6C" : `\u81EA\u52A8\u6D3E\u751F\u526F\u8272 ${humanResolved.secondary}`
        }
      ].map(
        (c) => h(
          "div",
          {
            key: c.key,
            style: {
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "8px 10px",
              borderRadius: "8px",
              background: "rgba(148, 163, 184, 0.08)",
              fontSize: "12px"
            }
          },
          h("span", null, c.label),
          h(
            "span",
            { style: { display: "inline-flex", alignItems: "center", gap: "6px" } },
            h("input", {
              type: "color",
              value: /^#[0-9a-fA-F]{6}$/.test(c.val) ? c.val : config[c.key],
              onChange: (e) => engine.updateConfig({ colorPreset: "custom", [c.key]: e.target.value }),
              style: { width: "26px", height: "22px", border: "none", background: "transparent", cursor: "pointer" }
            }),
            h("span", {
              title: c.secTitle,
              style: {
                width: "16px",
                height: "16px",
                borderRadius: "999px",
                background: c.secBg,
                border: "1px solid rgba(255,255,255,0.35)"
              }
            })
          )
        )
      )
    ),
    segGroup(
      [
        { id: "analogous", label: "\u90BB\u8FD1\u67D4\u548C\u6E10\u53D8\uFF08H+32\xB0\uFF09" },
        { id: "complementary", label: "\u8D5B\u535A\u649E\u8272\uFF08H+150\xB0\uFF09" }
      ],
      config.colorHarmony,
      (id) => engine.updateConfig({ colorPreset: "custom", colorHarmony: id })
    ),
    sectionTitle("\u7C92\u5B50\u7CBE\u7EC6\u53C2\u6570"),
    segGroup(
      [
        { id: "dot", label: "\u7EC6\u5706\u70B9\uFF08Colab\u98CE\uFF09" },
        { id: "spark", label: "\u5FAE\u661F\u706B\u82B1" },
        { id: "pixel", label: "\u7EC6\u50CF\u7D20\u5757" }
      ],
      config.particleShape,
      (id) => engine.updateConfig({ particleShape: id })
    ),
    sliderRow(
      "\u7C92\u5B50\u5927\u5C0F",
      `${Number(config.particleSize).toFixed(1)}px`,
      config.particleSize,
      0.8,
      5,
      0.1,
      (v) => engine.updateConfig({ particleSize: v })
    ),
    sliderRow(
      "\u5355\u6B21\u7C92\u5B50\u6570\u91CF",
      `${config.particleCount}`,
      config.particleCount,
      1,
      24,
      1,
      (v) => engine.updateConfig({ particleCount: v })
    ),
    sliderRow(
      "\u7206\u88C2\u901F\u5EA6",
      `${Number(config.particleSpeed).toFixed(1)}x`,
      config.particleSpeed,
      0.4,
      2,
      0.1,
      (v) => engine.updateConfig({ particleSpeed: v })
    ),
    sliderRow(
      "\u5F39\u6027\u53CD\u5F39\u7CFB\u6570",
      `${Math.round(Number(config.particleBounce) * 100)}%`,
      config.particleBounce,
      0,
      0.9,
      0.04,
      (v) => engine.updateConfig({ particleBounce: v })
    ),
    sliderRow(
      "\u5B58\u6D3B\u65F6\u95F4",
      `${config.particleLifeMs}ms`,
      config.particleLifeMs,
      280,
      1500,
      40,
      (v) => engine.updateConfig({ particleLifeMs: v })
    ),
    sectionTitle("\u8D77\u71C3\u95E8\u69DB\u4E0E\u53CD\u9988"),
    sliderRow(
      "\u4E00\u5B9A\u5A01\u529B\u8D77\u71C3\u9608\u503C",
      `${config.someThreshold}x COMBO`,
      config.someThreshold,
      0,
      60,
      2,
      (v) => engine.updateConfig({ someThreshold: v })
    ),
    sliderRow(
      "\u8FDE\u51FB\u8D85\u65F6\u5F52\u96F6",
      `${Number(config.comboTimeoutSec).toFixed(1)}s`,
      config.comboTimeoutSec,
      1.5,
      8,
      0.1,
      (v) => engine.updateConfig({ comboTimeoutSec: v })
    ),
    toggleRow(
      "\u8D85\u7EA7\u5A01\u529B\u753B\u9762\u5FAE\u9707",
      "\u4EC5\u5728\u8D85\u7EA7\u5A01\u529B\u6863\u4F4D\u751F\u6548",
      config.shakeEnabled,
      (v) => engine.updateConfig({ shakeEnabled: v })
    ),
    sliderRow(
      "\u9707\u52A8\u5E45\u5EA6\u4E0A\u9650",
      `${Number(config.shakeMaxPx).toFixed(1)}px`,
      config.shakeMaxPx,
      0.5,
      6,
      0.5,
      (v) => engine.updateConfig({ shakeMaxPx: v })
    ),
    toggleRow(
      "WebAudio \u5408\u6210\u97F3\u6548",
      "\u9ED8\u8BA4\u5173\u95ED\uFF1B\u5F00\u542F\u540E\u5728\u51FA\u706B\u82B1\u4E0E\u5347\u7EA7\u65F6\u64AD\u653E\u8F7B\u91CF\u7535\u5B50\u97F3",
      config.soundEnabled,
      (v) => engine.updateConfig({ soundEnabled: v })
    ),
    sliderRow(
      "\u97F3\u6548\u97F3\u91CF",
      `${Math.round(Number(config.soundVolume) * 100)}%`,
      config.soundVolume,
      0.01,
      0.25,
      0.01,
      (v) => engine.updateConfig({ soundVolume: v })
    ),
    sectionTitle("\u6781\u7B80\u900F\u660E HUD \u505C\u9760\u89D2\u843D"),
    segGroup(
      [
        { id: "bottom-right", label: "\u53F3\u4E0B" },
        { id: "top-right", label: "\u53F3\u4E0A" },
        { id: "bottom-left", label: "\u5DE6\u4E0B" },
        { id: "top-left", label: "\u5DE6\u4E0A" }
      ],
      config.hudPosition,
      (id) => engine.updateConfig({ hudPosition: id })
    ),
    h(
      "div",
      {
        style: {
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: "12px",
          opacity: 0.8,
          paddingTop: "6px"
        }
      },
      h(
        "span",
        null,
        `\u5F53\u524D\uFF1A${snap.mode === "ai" ? "AI" : "USER"} \xB7 \u5CF0\u503C ${snap.peakCharsPerSec.toFixed(0)} \u5B57/s \xB7 \u6700\u9AD8 ${snap.maxCombo}x`
      ),
      h(
        "div",
        { style: { display: "flex", gap: "6px" } },
        h(
          "button",
          {
            type: "button",
            onClick: () => engine.triggerTestBurst("ai"),
            style: {
              padding: "5px 10px",
              borderRadius: "6px",
              border: "1px solid rgba(148, 163, 184, 0.3)",
              background: "transparent",
              color: "inherit",
              cursor: "pointer"
            }
          },
          "\u8BD5\u653E AI"
        ),
        h(
          "button",
          {
            type: "button",
            onClick: () => engine.triggerTestBurst("human"),
            style: {
              padding: "5px 10px",
              borderRadius: "6px",
              border: "1px solid rgba(148, 163, 184, 0.3)",
              background: "transparent",
              color: "inherit",
              cursor: "pointer"
            }
          },
          "\u8BD5\u653E\u6253\u5B57"
        ),
        h(
          "button",
          {
            type: "button",
            onClick: () => engine.resetDefaults(),
            style: {
              padding: "5px 10px",
              borderRadius: "6px",
              border: "1px solid rgba(148, 163, 184, 0.3)",
              background: "transparent",
              color: "inherit",
              cursor: "pointer"
            }
          },
          "\u6062\u590D\u9ED8\u8BA4"
        )
      )
    )
  );
}

// src/entry.js
var h2 = React2.createElement;
var name = "dsh-power-level";
var inject = ["slots"];
function resolveShakeTarget() {
  if (typeof document === "undefined") return null;
  return document.querySelector("main") || document.querySelector("#root") || document.body;
}
function resolveSafeBounds() {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return { left: 16, right: 1e3, top: 48, bottom: 600 };
  }
  const vw = window.innerWidth || 1280;
  const vh = window.innerHeight || 800;
  const main = document.querySelector("main");
  const mainRect = main ? main.getBoundingClientRect() : null;
  const hasMain = Boolean(mainRect && mainRect.width > 200 && mainRect.height > 140);
  const left = hasMain ? Math.max(8, mainRect.left) : 8;
  const right = hasMain ? Math.min(vw - 8, mainRect.right) : vw - 8;
  const top = hasMain ? Math.max(8, mainRect.top) : 48;
  const composer = main && main.querySelector("[data-composer-card], [data-composer-seat]") || document.querySelector("[data-composer-card], [data-composer-seat]");
  const compRect = composer ? composer.getBoundingClientRect() : null;
  let bottom = hasMain ? Math.min(vh - 12, mainRect.bottom - 12) : vh - 20;
  if (compRect && compRect.height > 24 && compRect.top > top + 80) {
    bottom = Math.min(bottom, compRect.top);
  }
  return { left, right, top, bottom };
}
function PowerTriggerButton({ engine }) {
  const btnRef = React2.useRef(null);
  const [hover, setHover] = React2.useState(false);
  const [cfg, setCfg] = React2.useState(() => ({ ...engine.config }));
  React2.useEffect(() => {
    return engine.subscribe((_snap, config) => {
      setCfg(
        (prev) => prev.enabled === config.enabled && prev.preset === config.preset && prev.colorPreset === config.colorPreset && prev.aiColor === config.aiColor ? prev : { ...config }
      );
    });
  }, [engine]);
  const active = Boolean(cfg.enabled) && cfg.preset !== "off";
  const accent = resolveModeColors("ai", cfg).primary;
  return h2(
    "button",
    {
      ref: btnRef,
      type: "button",
      "data-power-level-trigger": "true",
      title: "Power Level \u5A01\u529B\u7B49\u7EA7\u8BBE\u7F6E",
      "aria-label": "Power Level \u5A01\u529B\u7B49\u7EA7\u8BBE\u7F6E",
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
        transition: "background 120ms ease, color 150ms ease, opacity 150ms ease"
      }
    },
    h2(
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
        "aria-hidden": true
      },
      h2("path", { d: "M13 2L4 14h6l-1 8 9-12h-6l1-8z" })
    )
  );
}
function apply(ctx) {
  const engine = new PowerLevelEngine({
    storageKey: "dsh-power-level:config:v3",
    getShakeTarget: resolveShakeTarget,
    getSafeBounds: resolveSafeBounds
  });
  const sessionGate = new SessionGate({
    onSessionSwitch: () => {
      aiObserver.muteTemporarily(1e3);
    }
  });
  const aiObserver = new AiStreamObserver(
    (delta) => {
      engine.emit({
        mode: "ai",
        chars: delta.chars,
        sampleText: delta.sampleText,
        x: delta.x,
        y: delta.y
      });
    },
    {
      canStream: () => sessionGate.allowsAiStreaming()
    }
  );
  const humanObserver = new HumanInputObserver((delta) => {
    engine.emit({
      mode: "human",
      chars: delta.chars,
      sampleText: delta.sampleText,
      x: delta.x,
      y: delta.y,
      floorY: delta.floorY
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
    return h2(PowerSettingsView, { engine, view: props?.view });
  }
  function ToolbarTrigger() {
    return h2(PowerTriggerButton, { engine });
  }
  if (ctx.slots && typeof ctx.slots.inject === "function") {
    ctx.slots.inject(
      "conversation.input.right",
      () => ctx.slots.register(
        {
          name: "conversation.input.right",
          id: `${name}-trigger`,
          order: 25
        },
        ToolbarTrigger
      )
    );
    ctx.slots.inject(
      "plugins.bundle.config",
      () => ctx.slots.register(
        {
          name: "plugins.bundle.config",
          key: name
        },
        SettingsPanel
      )
    );
    ctx.slots.inject(
      "plugins.row.config",
      () => ctx.slots.register(
        {
          name: "plugins.row.config",
          key: `${name}#${name}`
        },
        SettingsPanel
      )
    );
  }
}

return module.exports;
}});})();
