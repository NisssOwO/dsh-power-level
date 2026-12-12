# Power Level for DeepSeek Harness (`dsh-power-level`)

Colab-style **Power Level** plugin for **DeepSeek Harness (DSH)** — real-time sparks, elastic particle bounce, combo counter, and speed meter (`chars/s` & estimated `tok/s`) for both **AI streaming output** and **human typing**.

## Features
- **Auto-switching Dual Mode**: AI streaming mode & Human typing mode with independent combos, speed curves, and color palettes.
- **Colab Faithful Tiers**: `No Power` / `Some Power` (threshold-gated sparks) / `Many Power` (instant sparks + damped spring screen shake).
- **Explosive & Bouncy Physics**: 360° fine radial sparks with floor/wall elastic bounce, customizable size, count, speed, bounce restitution, lifetime, and shape (`dot` / `spark` / `pixel`).
- **One-Color Auto Harmony**: Built-in presets (including authentic **Colab Red-Orange Fire**, Dual, Cyber, Matrix, Sakura, Follow Text, Rainbow) plus single primary color picker that auto-derives harmonious secondary & highlight colors via HSL.
- **Zero-Overlap Native UI**: Settings button mounted natively in DSH's `conversation.input.right` composer toolbar; floating COMBO HUD is 100% click-through and dynamically avoids sidebars and the composer card.
- **3-Layer Streaming Gate**: Hooks DSH's native session store + multi-frame cadence gate + DOM scope filter so loading history or switching sessions never triggers false AI combos.

## Local Development
```bash
npm install
npm run build
npm test
```

## Packaging & Installing into DSH
```bash
cd plugins/dsh-power-level
npm pack --ignore-scripts
dsh plugin --profile desktop add ./dsh-power-level-0.5.0.tgz
```
