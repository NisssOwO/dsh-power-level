import * as React from "react";
import { POWER_PRESETS, COLOR_PRESETS, resolveModeColors } from "@power-level/core";

const h = React.createElement;
const RAINBOW_GRADIENT = "linear-gradient(90deg, #38bdf8, #c084fc, #f472b6, #facc15, #4ade80)";

/**
 * Native DSH plugin settings panel (synced live with the corner gear drawer).
 * @param {{ engine: import("@power-level/core").PowerLevelEngine, view?: string }} props
 */
export function PowerSettingsView({ engine, view }) {
  const [state, setState] = React.useState(() => ({
    config: { ...engine.config },
    snap: engine.fsm.snapshot(),
  }));

  React.useEffect(() => {
    return engine.subscribe((snap, config) => {
      setState({ config: { ...config }, snap });
    });
  }, [engine]);

  if (view === "summary") {
    const presetLabel = !state.config.enabled
      ? "已关闭"
      : POWER_PRESETS[state.config.preset]?.labelZh || state.config.preset;
    return h("span", null, `威力等级 · ${presetLabel}`);
  }

  const { config, snap } = state;
  const aiResolved = resolveModeColors("ai", config);
  const humanResolved = resolveModeColors("human", config);
  const accent = aiResolved.primary;

  const sectionTitle = (txt) =>
    h("div", { style: { fontSize: "12px", fontWeight: 700, opacity: 0.72, marginTop: "4px" } }, txt);

  const toggleRow = (label, desc, checked, onChange) =>
    h(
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
          gap: "12px",
        },
      },
      h(
        "div",
        null,
        h("div", { style: { fontSize: "13px", fontWeight: 600 } }, label),
        desc ? h("div", { style: { fontSize: "11.5px", opacity: 0.7, marginTop: "2px" } }, desc) : null,
      ),
      h("input", {
        type: "checkbox",
        checked: Boolean(checked),
        onChange: (e) => onChange(e.target.checked),
        style: { width: "16px", height: "16px", cursor: "pointer" },
      }),
    );

  const sliderRow = (label, valueText, value, min, max, step, onChange) =>
    h(
      "div",
      {
        style: {
          display: "flex",
          flexDirection: "column",
          gap: "4px",
          padding: "8px 12px",
          borderRadius: "10px",
          background: "rgba(148, 163, 184, 0.06)",
        },
      },
      h(
        "div",
        { style: { display: "flex", justifyContent: "space-between", fontSize: "12px" } },
        h("span", null, label),
        h("span", { style: { fontVariantNumeric: "tabular-nums", opacity: 0.85 } }, valueText),
      ),
      h("input", {
        type: "range",
        min,
        max,
        step,
        value,
        onChange: (e) => onChange(Number(e.target.value)),
        style: { width: "100%", cursor: "pointer" },
      }),
    );

  const segGroup = (items, activeId, onPick) =>
    h(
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
              cursor: "pointer",
            },
          },
          item.label,
        );
      }),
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
        maxWidth: "560px",
      },
    },
    toggleRow("启用 Power Level 特效", "总开关；关闭后立即静默", config.enabled, (v) =>
      engine.updateConfig({ enabled: v }),
    ),
    sectionTitle("Colab 威力等级档位"),
    segGroup(
      [
        { id: "off", label: "无威力" },
        { id: "some", label: "一定威力（达阈值出火花）" },
        { id: "many", label: "超级威力（立刻出+微震）" },
      ],
      config.preset,
      (id) => engine.updateConfig({ preset: id }),
    ),
    toggleRow("AI 吐字模式", "仅在真正 AI 流式输出时触发，自动屏蔽历史载入", config.aiEnabled, (v) =>
      engine.updateConfig({ aiEnabled: v }),
    ),
    toggleRow("人类打字模式", "在输入框打字时自动切换人类连击曲线与专属配色", config.humanEnabled, (v) =>
      engine.updateConfig({ humanEnabled: v }),
    ),

    sectionTitle("配色方案（单主色自动派生副色）"),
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
              cursor: "pointer",
            },
          },
          h("span", {
            style: {
              width: "12px",
              height: "12px",
              borderRadius: "999px",
              background: p.preview,
              border: "1px solid rgba(255,255,255,0.35)",
              flexShrink: 0,
            },
          }),
          h("span", null, p.labelZh),
        );
      }),
    ),
    h(
      "div",
      { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" } },
      [
        {
          label: "AI 主色 → 自动副色",
          key: "aiColor",
          val: aiResolved.primary,
          secBg: aiResolved.rainbow ? RAINBOW_GRADIENT : aiResolved.secondary,
          secTitle: aiResolved.rainbow ? "极光彩虹自动轮转" : `自动派生副色 ${aiResolved.secondary}`,
        },
        {
          label: "人类主色 → 自动副色",
          key: "humanColor",
          val: humanResolved.primary,
          secBg: humanResolved.rainbow ? RAINBOW_GRADIENT : humanResolved.secondary,
          secTitle: humanResolved.rainbow ? "极光彩虹自动轮转" : `自动派生副色 ${humanResolved.secondary}`,
        },
      ].map((c) =>
        h(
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
              fontSize: "12px",
            },
          },
          h("span", null, c.label),
          h(
            "span",
            { style: { display: "inline-flex", alignItems: "center", gap: "6px" } },
            h("input", {
              type: "color",
              value: /^#[0-9a-fA-F]{6}$/.test(c.val) ? c.val : config[c.key],
              onChange: (e) => engine.updateConfig({ colorPreset: "custom", [c.key]: e.target.value }),
              style: { width: "26px", height: "22px", border: "none", background: "transparent", cursor: "pointer" },
            }),
            h("span", {
              title: c.secTitle,
              style: {
                width: "16px",
                height: "16px",
                borderRadius: "999px",
                background: c.secBg,
                border: "1px solid rgba(255,255,255,0.35)",
              },
            }),
          ),
        ),
      ),
    ),
    segGroup(
      [
        { id: "analogous", label: "邻近柔和渐变（H+32°）" },
        { id: "complementary", label: "赛博撞色（H+150°）" },
      ],
      config.colorHarmony,
      (id) => engine.updateConfig({ colorPreset: "custom", colorHarmony: id }),
    ),

    sectionTitle("粒子精细参数"),
    segGroup(
      [
        { id: "dot", label: "细圆点（Colab风）" },
        { id: "spark", label: "微星火花" },
        { id: "pixel", label: "细像素块" },
      ],
      config.particleShape,
      (id) => engine.updateConfig({ particleShape: id }),
    ),
    sliderRow("粒子大小", `${Number(config.particleSize).toFixed(1)}px`, config.particleSize, 0.8, 5.0, 0.1, (v) =>
      engine.updateConfig({ particleSize: v }),
    ),
    sliderRow("单次粒子数量", `${config.particleCount}`, config.particleCount, 1, 24, 1, (v) =>
      engine.updateConfig({ particleCount: v }),
    ),
    sliderRow("爆裂速度", `${Number(config.particleSpeed).toFixed(1)}x`, config.particleSpeed, 0.4, 2.0, 0.1, (v) =>
      engine.updateConfig({ particleSpeed: v }),
    ),
    sliderRow("弹性反弹系数", `${Math.round(Number(config.particleBounce) * 100)}%`, config.particleBounce, 0, 0.9, 0.04, (v) =>
      engine.updateConfig({ particleBounce: v }),
    ),
    sliderRow("存活时间", `${config.particleLifeMs}ms`, config.particleLifeMs, 280, 1500, 40, (v) =>
      engine.updateConfig({ particleLifeMs: v }),
    ),

    sectionTitle("起燃门槛与反馈"),
    sliderRow("一定威力起燃阈值", `${config.someThreshold}x COMBO`, config.someThreshold, 0, 60, 2, (v) =>
      engine.updateConfig({ someThreshold: v }),
    ),
    sliderRow("连击超时归零", `${Number(config.comboTimeoutSec).toFixed(1)}s`, config.comboTimeoutSec, 1.5, 8.0, 0.1, (v) =>
      engine.updateConfig({ comboTimeoutSec: v }),
    ),
    toggleRow("超级威力画面微震", "仅在超级威力档位生效", config.shakeEnabled, (v) =>
      engine.updateConfig({ shakeEnabled: v }),
    ),
    sliderRow("震动幅度上限", `${Number(config.shakeMaxPx).toFixed(1)}px`, config.shakeMaxPx, 0.5, 6.0, 0.5, (v) =>
      engine.updateConfig({ shakeMaxPx: v }),
    ),
    toggleRow("WebAudio 合成音效", "默认关闭；开启后在出火花与升级时播放轻量电子音", config.soundEnabled, (v) =>
      engine.updateConfig({ soundEnabled: v }),
    ),
    sliderRow("音效音量", `${Math.round(Number(config.soundVolume) * 100)}%`, config.soundVolume, 0.01, 0.25, 0.01, (v) =>
      engine.updateConfig({ soundVolume: v }),
    ),

    sectionTitle("极简透明 HUD 停靠角落"),
    segGroup(
      [
        { id: "bottom-right", label: "右下" },
        { id: "top-right", label: "右上" },
        { id: "bottom-left", label: "左下" },
        { id: "top-left", label: "左上" },
      ],
      config.hudPosition,
      (id) => engine.updateConfig({ hudPosition: id }),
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
          paddingTop: "6px",
        },
      },
      h(
        "span",
        null,
        `当前：${snap.mode === "ai" ? "AI" : "USER"} · 峰值 ${snap.peakCharsPerSec.toFixed(0)} 字/s · 最高 ${snap.maxCombo}x`,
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
              cursor: "pointer",
            },
          },
          "试放 AI",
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
              cursor: "pointer",
            },
          },
          "试放打字",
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
              cursor: "pointer",
            },
          },
          "恢复默认",
        ),
      ),
    ),
  );
}
