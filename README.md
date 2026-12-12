<p align="center">
  <img src="./icon.svg" width="84" alt="dsh-power-level icon" />
</p>

# dsh-power-level

Colab-style **Power Level** plugin for **DeepSeek Harness (DSH)** — real-time sparks, elastic particle bounce, combo HUD, and speed meter (`chars/s` & estimated `tok/s`) for both **AI streaming output** and **human typing**.

DSH 威力等级特效插件：把 Google Colab 经典的「威力等级（Power Level）」搬进 DeepSeek Harness，同时支持 **AI 实时吐字速度** 与 **人类键盘打字** 双模式自动切换。

## Features / 功能特性

- **Auto-Switching Dual Mode / 双模式自动切换**：AI 吐字与人类打字拥有独立连击槽、独立速率曲线与独立配色，互不串档。
- **Colab Faithful Tiers / Colab 经典三档**：`无威力` / `一定威力`（连击达起燃阈值后出火花）/ `超级威力`（0 门槛立刻出火花 + 阻尼弹簧微震）。
- **Explosive & Bouncy Physics / 爆裂四散与弹性反弹**：360° 细腻火星爆裂、输入框/视口边缘弹性反弹，粒子大小、数量、爆裂速度、反弹系数、存活时间与形状（细圆点 / 微星火花 / 细像素块）均可滑块调节。
- **One-Color Auto Harmony / 单主色自动算副色**：内置 8 套预设（含正宗 **Colab 原版红橙火焰**、默认双色、赛博霓虹、翠绿矩阵、樱花粉紫、跟随正文、极光彩虹、自定义主色），只需选 1 个主色即可通过 HSL 色彩和谐算法自动派生副色与高光。
- **Zero-Overlap Native UI / 零遮挡原生交互**：设置按钮 ⚡ 原生挂载于 DSH 输入框工具栏（`conversation.input.right`），透明 COMBO 浮字 100% 点击穿透并动态避开左右侧栏与输入框。
- **3-Layer Streaming Gate / 三层防误触门控**：订阅 DSH 原生会话状态 + 连续多帧起流确认 + DOM 作用域过滤，切换会话或加载历史记录绝不误触发 AI 连击。

## Install / 安装方式

### 1. From GitHub / 通过 GitHub 安装
```bash
dsh plugin --profile desktop add github:NisssOwO/dsh-power-level
```

### 2. From Release Tarball / 通过发行包 `.tgz` 安装（免构建）
```bash
dsh plugin --profile desktop add https://github.com/NisssOwO/dsh-power-level/releases/download/v0.5.0/dsh-power-level-0.5.0.tgz
```

### 3. Local Development / 本地开发
```bash
npm install
npm run build
npm test
npm pack --ignore-scripts
```

## License

MIT © [NisssOwO](https://github.com/NisssOwO)
