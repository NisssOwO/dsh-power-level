# dsh-power-level

Colab 风格「威力等级（Power Level）」DeepSeek Harness 原生客户端插件。

## 特性
- **双模式自动切换**：AI 流式吐字自动切冷色电弧（高吐字曲线 + 估算 `tok/s`）；人类输入框打字自动切暖色火花（人类打字曲线），互不串档。
- **Colab 经典三档**：无威力 / 一定威力 / 超级威力。
- **三大效果**：吐字/光标处 Canvas2D 粒子火花、高威力轻量画面微震（带 4px 防眩晕上限）、可选 WebAudio 合成音效（默认关闭）。
- **无侵入生命周期**：禁用或卸载插件后自动清理全部画布、HUD 与事件监听。

## 构建与安装（desktop profile）
```bash
npm run build
npm pack --ignore-scripts
dsh plugin --profile desktop add ./dsh-power-level-0.1.0.tgz
```
