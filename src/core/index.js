import { PowerFSM, POWER_PRESETS, LEVEL_META, MODE_PROFILES } from "./power-fsm.js";
import { Speedometer, estimateTokens } from "./speedometer.js";
import { COLOR_PRESETS, deriveHarmonyPalette, resolveModeColors, hexToHsl, hslToHex } from "./colors.js";
import { ParticleOverlay } from "./particles.js";
import { ShakeController } from "./shake.js";
import { SoundSynth } from "./sound.js";
import { PowerHud } from "./hud.js";

export {
  PowerFSM,
  POWER_PRESETS,
  LEVEL_META,
  MODE_PROFILES,
  Speedometer,
  estimateTokens,
  COLOR_PRESETS,
  deriveHarmonyPalette,
  resolveModeColors,
  hexToHsl,
  hslToHex,
  ParticleOverlay,
  ShakeController,
  SoundSynth,
  PowerHud,
};

export const DEFAULT_CONFIG = Object.freeze({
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
  particleSpeed: 1.0,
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
  hudPosition: "bottom-right",
});

/**
 * High-level Power Level engine binding FSM, Canvas particles, Shake, WebAudio, and minimal Colab HUD.
 */
export class PowerLevelEngine {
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
    this.listeners = new Set();

    this.fsm = new PowerFSM(this.config);
    this.particles = new ParticleOverlay({
      container: options.particleContainer,
      scoped: options.scoped,
    });
    this.shake = new ShakeController({
      getTarget: options.getShakeTarget,
      enabled: this.config.shakeEnabled,
      maxPx: this.config.shakeMaxPx,
    });
    this.sound = new SoundSynth({
      enabled: this.config.soundEnabled,
      volume: this.config.soundVolume,
    });
    this.hud = new PowerHud({
      container: options.hudContainer,
      scoped: options.scoped,
      getSafeBounds: options.getSafeBounds,
      initialConfig: this.config,
      onConfigChange: (patch) => this.updateConfig(patch),
      onTestBurst: (mode) => this.triggerTestBurst(mode),
      onResetDefaults: () => this.resetDefaults(),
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
      // Ignore storage quota errors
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
    const h = this.particles.height || (typeof window !== "undefined" ? window.innerHeight : 300);

    const modes = targetMode === "both" ? ["ai", "human"] : [targetMode];
    modes.forEach((m, idx) => {
      const colors = resolveModeColors(m, this.config);
      const offsetX = modes.length === 2 ? (idx === 0 ? -55 : 55) : 0;
      const x = Math.max(40, Math.min(w - 40, w * 0.5 + offsetX));
      const y = Math.max(60, Math.min(h - 80, h * 0.45));
      this.particles.burst({
        x,
        y,
        floorY: Math.min(h - 6, y + 120),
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
        particleShape: this.config.particleShape,
      });
    });

    if (this.config.shakeEnabled && this.config.preset === "many") {
      this.shake.trigger(3, 0.9);
    }
    if (this.config.soundEnabled) {
      this.sound.playLevelUp(modes[0], 3);
    }

    // Briefly light up HUD with the previewed mode's colors without overwriting real combo
    if (this.mounted && this.config.hudVisible) {
      const previewMode = modes[0];
      const colors = resolveModeColors(previewMode, this.config);
      this.hud.flashPreview({
        mode: previewMode,
        primary: colors.primary,
        secondary: colors.secondary,
        glow: colors.glow,
        rainbow: colors.rainbow,
      });
    }
  }

  /**
   * @param {Partial<typeof DEFAULT_CONFIG>} patch
   */
  updateConfig(patch) {
    const nextPatch = { ...patch };

    // Sync primary colors & harmony when selecting a named preset
    if (
      nextPatch.colorPreset &&
      nextPatch.colorPreset !== "custom" &&
      COLOR_PRESETS[nextPatch.colorPreset]
    ) {
      const preset = COLOR_PRESETS[nextPatch.colorPreset];
      if (!preset.followText && !preset.rainbow) {
        if (nextPatch.aiColor === undefined) nextPatch.aiColor = preset.aiColor;
        if (nextPatch.humanColor === undefined) nextPatch.humanColor = preset.humanColor;
        if (nextPatch.colorHarmony === undefined) nextPatch.colorHarmony = preset.harmony;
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
      colorHarmony: this.config.colorHarmony,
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

      // Instant visual feedback when user changes colors (throttled for color picker dragging)
      const colorChanged =
        patch.colorPreset !== undefined ||
        patch.aiColor !== undefined ||
        patch.humanColor !== undefined ||
        patch.colorHarmony !== undefined;
      if (colorChanged) {
        const now = Date.now();
        if (now - this._previewThrottleAt > 140) {
          this._previewThrottleAt = now;
          const previewMode =
            patch.aiColor !== undefined && patch.humanColor === undefined
              ? "ai"
              : patch.humanColor !== undefined && patch.aiColor === undefined
                ? "human"
                : "both";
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

    const x =
      typeof event.x === "number" && Number.isFinite(event.x)
        ? event.x
        : (this.particles.width || 300) * 0.5;
    const y =
      typeof event.y === "number" && Number.isFinite(event.y)
        ? event.y
        : (this.particles.height || 300) * 0.5;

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
        particleShape: this.config.particleShape,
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
        // Isolate subscriber errors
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
}
