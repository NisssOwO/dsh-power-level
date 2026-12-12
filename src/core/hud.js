import { POWER_PRESETS } from "./power-fsm.js";
import { COLOR_PRESETS, resolveModeColors } from "./colors.js";

/**
 * Zero-overlap Colab-inspired transparent floating HUD + anchored settings popover.
 * - Floating COMBO layer is 100% pointer-events: none (click-through) and dynamically aligns
 *   to the host chat safe-bounds (avoiding left sidebar, right sidebar, top header, and bottom composer).
 * - Settings popover opens anchored to a native toolbar button (e.g. DSH conversation.input.right)
 *   or optional fallback corner gear, clamped strictly inside the viewport.
 */

const HUD_STYLE_ID = "power-level-hud-style-v5";
const RAINBOW_GRADIENT = "linear-gradient(90deg, #38bdf8, #c084fc, #f472b6, #facc15, #4ade80)";

const HUD_CSS = `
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

export class PowerHud {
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
    this.onTestBurst = options.onTestBurst || (() => {});
    this.onResetDefaults = options.onResetDefaults || (() => {});
    /** @type {HTMLElement | null} */
    this.root = null;
    /** @type {HTMLElement | null} */
    this.drawerEl = null;
    /** @type {HTMLElement | null} */
    this.anchorEl = null;
    /** @type {HTMLStyleElement | null} */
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
      this.styleEl = /** @type {HTMLStyleElement} */ (style);
    }

    const host = this.container || document.body;
    if (!host) return;

    // 1. Pure click-through floating COMBO HUD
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
        <div class="pl-speed-line" data-pl="speed">0 字/s</div>
      </div>
    `;

    // 2. Standalone anchored settings popover (hidden until native ⚡ trigger is clicked)
    const colorChipsHtml = Object.values(COLOR_PRESETS)
      .map(
        (p) =>
          `<button type="button" class="pl-preset-chip" data-pl-color-preset="${p.id}"><span class="pl-preset-dot" style="background:${p.preview};"></span><span>${p.labelZh}</span></button>`,
      )
      .join("");

    const drawer = document.createElement("div");
    drawer.className = "pl-drawer";
    drawer.dataset.powerLevelHud = "true";
    drawer.innerHTML = `
      <div class="pl-sec-title">
        <span>Power Level 设置</span>
        <label class="pl-check-row" style="font-weight:600;color:#e2e8f0;">
          <span>启用</span>
          <input type="checkbox" data-pl-check="enabled" />
        </label>
      </div>

      <div class="pl-btn-group">
        <button type="button" class="pl-seg" data-pl-preset="off">无威力</button>
        <button type="button" class="pl-seg" data-pl-preset="some">一定威力</button>
        <button type="button" class="pl-seg" data-pl-preset="many">超级威力</button>
      </div>

      <div style="display:flex;gap:12px;">
        <label class="pl-check-row" style="flex:1;"><span>AI 吐字</span><input type="checkbox" data-pl-check="aiEnabled" /></label>
        <label class="pl-check-row" style="flex:1;"><span>人类打字</span><input type="checkbox" data-pl-check="humanEnabled" /></label>
      </div>

      <div class="pl-divider"></div>
      <div class="pl-sec-title"><span>配色（单主色自动算副色）</span></div>
      <div class="pl-preset-grid">${colorChipsHtml}</div>

      <div class="pl-color-pair" data-pl="customColors">
        <div class="pl-color-box">
          <span>AI</span>
          <span class="pl-color-swatches">
            <input type="color" data-pl-color="aiColor" title="AI 主色" />
            <span class="pl-auto-swatch" data-pl="aiAutoSwatch" title="自动派生副色"></span>
          </span>
        </div>
        <div class="pl-color-box">
          <span>人</span>
          <span class="pl-color-swatches">
            <input type="color" data-pl-color="humanColor" title="人类主色" />
            <span class="pl-auto-swatch" data-pl="humanAutoSwatch" title="自动派生副色"></span>
          </span>
        </div>
      </div>

      <div class="pl-btn-group" data-pl="harmonyGroup">
        <button type="button" class="pl-seg" data-pl-harmony="analogous">邻近柔和渐变</button>
        <button type="button" class="pl-seg" data-pl-harmony="complementary">赛博撞色</button>
      </div>

      <div class="pl-divider"></div>
      <div class="pl-sec-title"><span>粒子精细参数</span></div>

      <div class="pl-btn-group">
        <button type="button" class="pl-seg" data-pl-shape="dot">细圆点</button>
        <button type="button" class="pl-seg" data-pl-shape="spark">微星火花</button>
        <button type="button" class="pl-seg" data-pl-shape="pixel">细像素块</button>
      </div>

      <div class="pl-slider-row">
        <div class="pl-slider-head"><span>粒子大小</span><span data-pl-val="particleSize">1.6px</span></div>
        <input type="range" min="0.8" max="5.0" step="0.1" data-pl-range="particleSize" />
      </div>
      <div class="pl-slider-row">
        <div class="pl-slider-head"><span>单次数量</span><span data-pl-val="particleCount">10</span></div>
        <input type="range" min="1" max="24" step="1" data-pl-range="particleCount" />
      </div>
      <div class="pl-slider-row">
        <div class="pl-slider-head"><span>爆裂速度</span><span data-pl-val="particleSpeed">1.0x</span></div>
        <input type="range" min="0.4" max="2.0" step="0.1" data-pl-range="particleSpeed" />
      </div>
      <div class="pl-slider-row">
        <div class="pl-slider-head"><span>弹性反弹</span><span data-pl-val="particleBounce">64%</span></div>
        <input type="range" min="0" max="0.9" step="0.04" data-pl-range="particleBounce" />
      </div>
      <div class="pl-slider-row">
        <div class="pl-slider-head"><span>存活时间</span><span data-pl-val="particleLifeMs">780ms</span></div>
        <input type="range" min="280" max="1500" step="40" data-pl-range="particleLifeMs" />
      </div>

      <div class="pl-divider"></div>
      <div class="pl-sec-title"><span>起燃门槛与反馈</span></div>

      <div class="pl-slider-row">
        <div class="pl-slider-head"><span>一定威力起燃阈值</span><span data-pl-val="someThreshold">20x</span></div>
        <input type="range" min="0" max="60" step="2" data-pl-range="someThreshold" />
      </div>
      <div class="pl-slider-row">
        <div class="pl-slider-head"><span>连击超时</span><span data-pl-val="comboTimeoutSec">3.2s</span></div>
        <input type="range" min="1.5" max="8.0" step="0.1" data-pl-range="comboTimeoutSec" />
      </div>

      <label class="pl-check-row"><span>超级威力画面微震</span><input type="checkbox" data-pl-check="shakeEnabled" /></label>
      <div class="pl-slider-row">
        <div class="pl-slider-head"><span>震动幅度</span><span data-pl-val="shakeMaxPx">2.8px</span></div>
        <input type="range" min="0.5" max="6.0" step="0.5" data-pl-range="shakeMaxPx" />
      </div>

      <label class="pl-check-row"><span>WebAudio 合成音效</span><input type="checkbox" data-pl-check="soundEnabled" /></label>
      <div class="pl-slider-row">
        <div class="pl-slider-head"><span>音效音量</span><span data-pl-val="soundVolume">8%</span></div>
        <input type="range" min="0.01" max="0.25" step="0.01" data-pl-range="soundVolume" />
      </div>

      <div class="pl-divider"></div>
      <div class="pl-sec-title"><span>COMBO 浮字位置（聊天区内自动避让）</span></div>
      <div class="pl-btn-group">
        <button type="button" class="pl-seg" data-pl-pos="bottom-right">右下</button>
        <button type="button" class="pl-seg" data-pl-pos="top-right">右上</button>
        <button type="button" class="pl-seg" data-pl-pos="bottom-left">左下</button>
        <button type="button" class="pl-seg" data-pl-pos="top-left">左上</button>
      </div>

      <div class="pl-btn-group" style="margin-top:2px;">
        <button type="button" class="pl-seg" data-pl="testAiBtn">试放 AI</button>
        <button type="button" class="pl-seg" data-pl="testHumanBtn">试放打字</button>
        <button type="button" class="pl-seg" data-pl="resetBtn">恢复默认</button>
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
    const bounds = this.getSafeBounds
      ? this.getSafeBounds()
      : { left: 16, right: vw - 16, top: 52, bottom: vh - 20 };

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
      barEl.style.background = preview.rainbow
        ? RAINBOW_GRADIENT
        : `linear-gradient(90deg, ${preview.primary}, ${preview.secondary})`;
      barEl.style.boxShadow = `0 0 8px ${preview.glow}`;
    }
    if (speedEl && this.lastCombo === 0) {
      speedEl.textContent = COLOR_PRESETS[this.config.colorPreset]?.labelZh || "配色预览";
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
      aiSw.title = aiResolved.rainbow ? "极光彩虹自动轮转" : `自动派生副色 ${aiResolved.secondary}`;
    }
    if (humanSw instanceof HTMLElement) {
      humanSw.style.background = humanResolved.rainbow ? RAINBOW_GRADIENT : humanResolved.secondary;
      humanSw.title = humanResolved.rainbow ? "极光彩虹自动轮转" : `自动派生副色 ${humanResolved.secondary}`;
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
      comboEl.style.textShadow =
        snap.sparksAllowed && snap.combo > 0 ? `0 0 14px ${snap.glow}` : "0 1px 4px rgba(0,0,0,0.4)";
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
      barEl.style.background = snap.rainbow
        ? RAINBOW_GRADIENT
        : `linear-gradient(90deg, ${snap.primary}, ${snap.secondary})`;
      barEl.style.boxShadow = snap.sparksAllowed ? `0 0 8px ${snap.glow}` : "none";
    }

    if (speedEl) {
      const sparkHint =
        snap.preset === "some" && !snap.sparksAllowed && snap.combo > 0
          ? ` · ${snap.combo}/${snap.someThreshold}`
          : "";
      speedEl.textContent = `${snap.charsPerSec.toFixed(0)} 字/s · ${snap.tokensPerSec.toFixed(0)} tok/s${sparkHint}`;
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
}
