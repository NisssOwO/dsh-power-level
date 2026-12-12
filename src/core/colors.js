/**
 * Zero-dependency HSL color harmony generator.
 * Pick ONE primary color -> automatically derives harmonious secondary, highlight, deep accent, and glow.
 */

export const COLOR_PRESETS = Object.freeze({
  colab: {
    id: "colab",
    labelZh: "Colab 原版",
    aiColor: "#ef4444",
    humanColor: "#ef4444",
    harmony: "analogous",
    multiPalette: ["#ff2d2d", "#ef4444", "#dc2626", "#ff5722", "#ff7043", "#ffab00"],
    aiSecondary: "#ff7043",
    humanSecondary: "#ffab00",
    preview: "linear-gradient(135deg, #dc2626 0%, #ef4444 45%, #ff6b1a 80%, #ffab00 100%)",
  },
  dual: {
    id: "dual",
    labelZh: "默认双色",
    aiColor: "#38bdf8",
    humanColor: "#fb923c",
    harmony: "analogous",
    preview: "linear-gradient(135deg, #38bdf8, #818cf8 50%, #fb923c)",
  },
  cyber: {
    id: "cyber",
    labelZh: "赛博霓虹",
    aiColor: "#22d3ee",
    humanColor: "#f43f5e",
    harmony: "complementary",
    preview: "linear-gradient(135deg, #22d3ee, #f43f5e)",
  },
  matrix: {
    id: "matrix",
    labelZh: "翠绿矩阵",
    aiColor: "#22c55e",
    humanColor: "#84cc16",
    harmony: "analogous",
    preview: "linear-gradient(135deg, #22c55e, #2dd4bf)",
  },
  sakura: {
    id: "sakura",
    labelZh: "樱花粉紫",
    aiColor: "#f472b6",
    humanColor: "#fb7185",
    harmony: "analogous",
    preview: "linear-gradient(135deg, #f472b6, #c084fc)",
  },
  text: {
    id: "text",
    labelZh: "跟随正文",
    aiColor: "#cbd5e1",
    humanColor: "#cbd5e1",
    harmony: "analogous",
    followText: true,
    preview: "linear-gradient(135deg, #e2e8f0, #94a3b8)",
  },
  rainbow: {
    id: "rainbow",
    labelZh: "极光彩虹",
    aiColor: "#f472b6",
    humanColor: "#facc15",
    harmony: "analogous",
    rainbow: true,
    preview: "linear-gradient(135deg, #38bdf8, #c084fc, #f472b6, #facc15, #4ade80)",
  },
  custom: {
    id: "custom",
    labelZh: "自定义主色",
    aiColor: "#38bdf8",
    humanColor: "#fb923c",
    harmony: "analogous",
    preview: "conic-gradient(#38bdf8, #a855f7, #fb923c, #facc15, #22c55e, #38bdf8)",
  },
});

/**
 * Clamp number to [min, max].
 */
function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

/**
 * Parse #RGB or #RRGGBB to { r, g, b } in 0..255.
 * @param {string} hex
 */
export function hexToRgb(hex) {
  let clean = String(hex || "").trim().replace(/^#/, "");
  if (clean.length === 3) {
    clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
  }
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    return { r: 56, g: 189, b: 248 };
  }
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

/**
 * Convert #RRGGBB to { h: 0..360, s: 0..100, l: 0..100 }.
 * @param {string} hex
 */
export function hexToHsl(hex) {
  const { r: r255, g: g255, b: b255 } = hexToRgb(hex);
  const r = r255 / 255;
  const g = g255 / 255;
  const b = b255 / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));

  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }

  return {
    h: Math.round(h) % 360,
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

/**
 * Convert HSL (h: 0..360, s: 0..100, l: 0..100) to #RRGGBB.
 */
export function hslToHex(h, s, l) {
  const hh = ((h % 360) + 360) % 360;
  const ss = clamp(s, 0, 100) / 100;
  const ll = clamp(l, 0, 100) / 100;

  const c = (1 - Math.abs(2 * ll - 1)) * ss;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = ll - c / 2;

  let r = 0, g = 0, b = 0;
  if (hh < 60) [r, g, b] = [c, x, 0];
  else if (hh < 120) [r, g, b] = [x, c, 0];
  else if (hh < 180) [r, g, b] = [0, c, x];
  else if (hh < 240) [r, g, b] = [0, x, c];
  else if (hh < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  const toHex = (n) =>
    Math.round((n + m) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Parse rgb(r, g, b) CSS string to #RRGGBB.
 * @param {string} cssColor
 */
function cssRgbToHex(cssColor) {
  const m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(String(cssColor || "").trim());
  if (!m) return null;
  const toHex = (v) => clamp(Number(v), 0, 255).toString(16).padStart(2, "0");
  return `#${toHex(m[1])}${toHex(m[2])}${toHex(m[3])}`;
}

/**
 * Automatically derive secondary, highlight spark, deep accent, and glow from ONE primary hex color.
 * @param {string} primaryHex
 * @param {"analogous" | "complementary"} [harmony]
 */
export function deriveHarmonyPalette(primaryHex, harmony = "analogous") {
  const { h, s, l } = hexToHsl(primaryHex);
  const { r: r0, g: g0, b: b0 } = hexToRgb(primaryHex);
  const chroma = (Math.max(r0, g0, b0) - Math.min(r0, g0, b0)) / 255;
  const shift = harmony === "complementary" ? 150 : 32;

  // Low-chroma neutral colors (white/off-white/grey/black text) stay neutral silver/slate instead of shifting into muddy brown
  if (s < 16 || chroma < 0.08) {
    const neutralS = Math.min(s, 10);
    const primary = hslToHex(h, neutralS, l);
    const secondary = hslToHex(h, neutralS, l > 55 ? clamp(l - 18, 35, 82) : clamp(l + 24, 30, 80));
    const highlight = hslToHex(h, 0, clamp(l + 24, 72, 98));
    const deep = hslToHex(h, neutralS, clamp(l - 22, 18, 65));
    const { r, g, b } = hexToRgb(primary);
    return {
      primary,
      secondary,
      highlight,
      deep,
      glow: `rgba(${r}, ${g}, ${b}, 0.38)`,
      palette: [primary, secondary, highlight, deep, primary],
      rainbow: false,
    };
  }

  const primary = hslToHex(h, s, l);
  const secondary = hslToHex(h + shift, clamp(s + 4, 25, 95), clamp(l, 42, 72));
  const highlight = hslToHex(h - 10, clamp(s - 8, 10, 95), clamp(l + 22, 65, 94));
  const deep = hslToHex(h + Math.round(shift * 1.35), clamp(s + 6, 25, 95), clamp(l - 10, 28, 62));

  const { r, g, b } = hexToRgb(primary);
  const glow = `rgba(${r}, ${g}, ${b}, 0.42)`;

  return {
    primary,
    secondary,
    highlight,
    deep,
    glow,
    palette: [primary, secondary, highlight, deep, primary],
    rainbow: false,
  };
}

/**
 * Resolve active color theme for AI or Human mode from engine config.
 * @param {"ai" | "human"} mode
 * @param {{
 *   colorPreset?: string,
 *   aiColor?: string,
 *   humanColor?: string,
 *   colorHarmony?: "analogous" | "complementary",
 * }} config
 */
export function resolveModeColors(mode, config = {}) {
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
      multiPalette: true,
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
      rainbow: true,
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
      // fallback
    }
    return deriveHarmonyPalette(textHex, "analogous");
  }

  const primaryHex =
    presetId === "custom"
      ? mode === "ai"
        ? config.aiColor || "#38bdf8"
        : config.humanColor || "#fb923c"
      : mode === "ai"
        ? preset.aiColor
        : preset.humanColor;

  const harmony = presetId === "custom" ? config.colorHarmony || "analogous" : preset.harmony;
  return deriveHarmonyPalette(primaryHex, harmony);
}
