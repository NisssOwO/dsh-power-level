import test from "node:test";
import assert from "node:assert/strict";
import { PowerFSM, PowerLevelEngine, Speedometer, estimateTokens, deriveHarmonyPalette, hexToHsl } from "../src/core/index.js";

test("estimateTokens differentiates CJK and Latin text", () => {
  const cjk = estimateTokens(10, "你好世界测试一下中文");
  const latin = estimateTokens(10, "helloworld");
  assert.ok(cjk > latin, `expected CJK (${cjk}) > Latin (${latin})`);
});

test("deriveHarmonyPalette computes harmonious secondary and highlight from one primary hex", () => {
  const analog = deriveHarmonyPalette("#38bdf8", "analogous");
  const comp = deriveHarmonyPalette("#38bdf8", "complementary");

  assert.notEqual(analog.primary, analog.secondary);
  assert.notEqual(analog.secondary, comp.secondary);
  assert.equal(analog.palette.length, 5);

  const pHsl = hexToHsl(analog.primary);
  const sHsl = hexToHsl(analog.secondary);
  const hHsl = hexToHsl(analog.highlight);
  assert.ok(hHsl.l > pHsl.l, "highlight should be brighter than primary");
  assert.ok(Math.abs(sHsl.h - pHsl.h) >= 25, "analogous secondary should shift hue");
});

test("Speedometer computes sliding-window chars/sec and retains peak", () => {
  const meter = new Speedometer({ windowMs: 1000 });
  meter.record(20, 1000, "hello world 12345678");
  const s1 = meter.record(30, 1300, "你好世界测试文本三十个字符左右");
  assert.ok(s1.charsPerSec > 50);
  assert.equal(s1.totalChars, 50);
  const peak = s1.peakCharsPerSec;

  const s2 = meter.snapshot(3000);
  assert.equal(s2.charsPerSec, 0);
  assert.equal(s2.peakCharsPerSec, peak);
});

test("PowerFSM enforces Colab threshold on some power and instant sparks + shake on many power", () => {
  const fsm = new PowerFSM({ preset: "some", someThreshold: 20 });

  // Under threshold (combo = 5 < 20): no sparks, no shake
  const r1 = fsm.emit("ai", 20, 1000);
  assert.equal(r1.enabled, true);
  assert.equal(r1.someThreshold, 20);
  assert.equal(r1.combo, 5);
  assert.equal(r1.sparksAllowed, false);
  assert.equal(r1.shakeAllowed, false);
  assert.ok(r1.comboTimeLeftRatio > 0.9);

  // Reach threshold (combo = 20): sparks turn on, shake stays off in "some"
  const r2 = fsm.emit("ai", 60, 1200);
  assert.equal(r2.combo, 20);
  assert.equal(r2.sparksAllowed, true);
  assert.equal(r2.shakeAllowed, false);

  // Switch to "many": instant sparks + shake allowed even at combo 1
  fsm.reset();
  fsm.setPreset("many");
  const r3 = fsm.emit("human", 1, 2000);
  assert.equal(r3.combo, 1);
  assert.equal(r3.sparksAllowed, true);
  assert.equal(r3.shakeAllowed, true);
});

test("PowerFSM switches automatically between AI and human modes with independent combos", () => {
  const fsm = new PowerFSM({ preset: "many" });

  const aiRes = fsm.emit("ai", 24, 1000, "const x = 1; const y = 2;");
  assert.equal(aiRes.mode, "ai");
  assert.equal(aiRes.combo, 6);

  const humanRes = fsm.emit("human", 1, 1100, "a");
  assert.equal(humanRes.mode, "human");
  assert.equal(humanRes.combo, 1);
  assert.notEqual(aiRes.primary, humanRes.primary);

  const snap = fsm.snapshot(1200);
  assert.equal(snap.tracks.ai.combo, 6);
  assert.equal(snap.tracks.human.combo, 1);
});

test("PowerFSM respects enabled/off and decays combo/energy over time", () => {
  const fsm = new PowerFSM({ preset: "off" });
  assert.equal(fsm.emit("ai", 50, 1000), null);

  fsm.setPreset("many");
  for (let i = 0; i < 8; i++) {
    fsm.emit("ai", 25, 1000 + i * 80);
  }
  const hot = fsm.snapshot(1650);
  assert.ok(hot.level >= 2);
  assert.ok(hot.energy > 40);

  const cold = fsm.snapshot(10000);
  assert.equal(cold.energy, 0);
  assert.equal(cold.combo, 0);
  assert.equal(cold.level, 0);
  assert.equal(cold.comboTimeLeftRatio, 0);
});

test("PowerLevelEngine.updateConfig syncs colors and harmony when switching colorPreset", () => {
  const engine = new PowerLevelEngine();
  const initialPrimary = engine.fsm.snapshot().primary;

  engine.updateConfig({ colorPreset: "matrix" });
  assert.equal(engine.config.aiColor, "#22c55e");
  assert.equal(engine.config.humanColor, "#84cc16");
  assert.notEqual(engine.fsm.snapshot().primary, initialPrimary);

  engine.updateConfig({ colorPreset: "cyber" });
  assert.equal(engine.config.aiColor, "#22d3ee");
  assert.equal(engine.config.humanColor, "#f43f5e");
  assert.equal(engine.config.colorHarmony, "complementary");

  engine.updateConfig({ colorPreset: "colab" });
  const colabSnap = engine.fsm.snapshot();
  assert.equal(colabSnap.primary, "#ef4444");
  assert.ok(colabSnap.palette.includes("#ff2d2d") && colabSnap.palette.includes("#dc2626"));

  engine.updateConfig({ colorPreset: "rainbow" });
  assert.equal(engine.fsm.snapshot().rainbow, true);

  // Neutral grey/white text stays neutral instead of shifting into brown
  const neutral = deriveHarmonyPalette("#e6e2db", "analogous");
  assert.ok(hexToHsl(neutral.secondary).s < 15, "neutral text should keep low saturation");

  // triggerTestBurst must NOT mutate user's saved preset/enabled settings
  engine.updateConfig({ enabled: false, preset: "off" });
  engine.triggerTestBurst("ai");
  assert.equal(engine.config.enabled, false);
  assert.equal(engine.config.preset, "off");

  engine.destroy();
});
