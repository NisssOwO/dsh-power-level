/**
 * Explosive & bouncy Colab / activate-power-mode Canvas2D particle engine.
 * - Radial 360° scatter burst with strong initial impulse, low air drag, and crisp gravity.
 * - Real floor & viewport-wall elastic bounce (boing-boing-boing) with tunable restitution.
 * - Fine spark sizing (default 1.6px) with randomized speed/size hierarchy so bursts feel crisp, never chunky.
 */

const MAX_PARTICLES = 320;

export class ParticleOverlay {
  /**
   * @param {{ container?: HTMLElement, zIndex?: number, scoped?: boolean }} [options]
   */
  constructor(options = {}) {
    this.container = options.container || null;
    this.scoped = Boolean(options.scoped && options.container);
    this.zIndex = options.zIndex ?? 2147483000;
    /** @type {HTMLCanvasElement | null} */
    this.canvas = null;
    /** @type {CanvasRenderingContext2D | null} */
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

    // Keep canvas synced if viewport/container resized without firing resize event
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
    // Gentle throttle only for ultra-dense AI streams; human keystrokes always pop crisply
    const minGap = opts.mode === "ai" ? 26 : 12;
    if (!opts.levelUp && now - this.lastBurstAt < minGap) return;
    this.lastBurstAt = now;

    const scale = opts.scale ?? 1;
    if (scale <= 0) return;

    const baseSize = Math.max(0.6, Math.min(6, opts.particleSize ?? 1.6));
    const userCount = Math.max(1, Math.min(24, opts.particleCount ?? 10));
    const speedMul = Math.max(0.3, Math.min(2.5, opts.particleSpeed ?? 1.0));
    const lifeSec = Math.max(0.25, Math.min(1.8, (opts.particleLifeMs ?? 780) / 1000));
    const bounce = Math.max(0, Math.min(0.92, opts.particleBounce ?? 0.64));
    const shape = opts.particleShape || "dot";

    const count = Math.max(
      2,
      Math.round((opts.levelUp ? userCount * 1.85 + 6 : userCount) * scale),
    );
    const palette = opts.palette && opts.palette.length > 0 ? opts.palette : ["#38bdf8"];

    // Pick a lively bounce floor near the composer/line bottom (clamped inside viewport)
    const rawFloor = typeof opts.floorY === "number" && Number.isFinite(opts.floorY)
      ? opts.floorY
      : opts.y + 88;
    const floorY = Math.max(opts.y + 24, Math.min(this.height - 4, rawFloor));

    for (let i = 0; i < count; i++) {
      if (this.particles.length >= MAX_PARTICLES) {
        this.particles.shift();
      }

      // True 360° explosive radial scatter with lively upward kick
      const angle = Math.random() * Math.PI * 2;
      const radialSpeed = ((opts.levelUp ? 160 : 95) + Math.random() * (245 + opts.level * 28)) * speedMul;
      const upwardKick = (125 + Math.random() * 140) * speedMul;

      const vx = Math.cos(angle) * radialSpeed * 1.15;
      const vy = Math.sin(angle) * radialSpeed * 0.85 - upwardKick;

      // Fine size hierarchy (some tiny pinpoint sparks, some medium)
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
        shape,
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
    const dt = Math.min(0.04, Math.max(0.001, (ts - this.lastFrameAt) / 1000));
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

      // Elastic floor bounce (boing-boing-boing)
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

      // Elastic viewport side/top wall bounce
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
      // Keep bright for first 60% of flight/bounces, then fade smoothly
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
}
