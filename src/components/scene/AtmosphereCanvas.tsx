"use client";

import { useEffect, useRef } from "react";
import { pointer } from "@/lib/pointer";

const TAU = Math.PI * 2;
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

type Dust = { x: number; y: number; z: number; r: number; phase: number; tw: number; vx: number; vy: number };
type Flake = { layer: 0 | 1 | 2; x: number; y: number; r: number; vy: number; vx: number; phase: number; tw: number; alpha: number; twSpeed: number };
type Star = { x: number; y: number; r: number; phase: number; speed: number };
type Ghost = { s: number; size: number; kind: "ring" | "warm" | "cool"; alpha: number };

const GHOSTS: Ghost[] = [
  { s: 0.34, size: 0.05, kind: "ring", alpha: 0.2 },
  { s: 0.58, size: 0.11, kind: "warm", alpha: 0.11 },
  { s: 0.86, size: 0.034, kind: "cool", alpha: 0.22 },
  { s: 1.22, size: 0.16, kind: "cool", alpha: 0.085 },
  { s: 1.62, size: 0.07, kind: "ring", alpha: 0.18 },
  { s: 2.05, size: 0.12, kind: "warm", alpha: 0.075 },
];

const SNOW_CFG = [
  { rMin: 0.55, rMax: 1.25, vMin: 13, vMax: 24, aMin: 0.26, aMax: 0.46, push: 0 },
  { rMin: 1.15, rMax: 2.0, vMin: 25, vMax: 42, aMin: 0.42, aMax: 0.7, push: 0.45 },
  { rMin: 2.1, rMax: 3.6, vMin: 40, vMax: 68, aMin: 0.62, aMax: 0.92, push: 1 },
] as const;

// Sun beam recipe: angle (degrees, 0 = right, 90 = straight down), half-width (deg), opacity
const RAYS: { a: number; w: number; o: number }[] = [
  { a: 18, w: 2.6, o: 0.12 },
  { a: 26, w: 1.3, o: 0.075 },
  { a: 32, w: 3.4, o: 0.16 },
  { a: 39, w: 1.6, o: 0.085 },
  { a: 45, w: 4.2, o: 0.17 },
  { a: 53, w: 1.7, o: 0.08 },
  { a: 59, w: 4.6, o: 0.15 },
  { a: 66, w: 1.5, o: 0.075 },
  { a: 72, w: 3.2, o: 0.12 },
  { a: 79, w: 1.7, o: 0.07 },
  { a: 86, w: 2.6, o: 0.09 },
];

function makeSprite(size: number, paint: (g: CanvasRenderingContext2D, s: number) => void) {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");
  if (g) paint(g, size);
  return c;
}

/** Pre-renders the soft god-rays once per resize; per-frame cost is a single drawImage. */
function buildRays(w: number, h: number) {
  const s = Math.min(1, 1800 / Math.max(w, h));
  const cw = Math.max(2, Math.round(w * s));
  const ch = Math.max(2, Math.round(h * s));
  const c = document.createElement("canvas");
  c.width = cw;
  c.height = ch;
  const g = c.getContext("2d");
  if (!g) return c;

  const sx = cw * 0.12;
  const sy = ch * 0.24;
  const len = Math.hypot(cw, ch) * 1.15;

  g.globalCompositeOperation = "lighter";

  // Wide ambient cone so the whole beams read as one hazy light mass
  const coneGrad = g.createLinearGradient(sx, sy, sx + Math.cos(0.9) * len, sy + Math.sin(0.9) * len);
  coneGrad.addColorStop(0, "rgba(255, 232, 186, 0.1)");
  coneGrad.addColorStop(0.5, "rgba(255, 224, 170, 0.045)");
  coneGrad.addColorStop(1, "rgba(255, 220, 160, 0)");
  g.fillStyle = coneGrad;
  g.beginPath();
  g.moveTo(sx, sy);
  g.lineTo(sx + Math.cos(0.2) * len, sy + Math.sin(0.2) * len);
  g.lineTo(sx + Math.cos(1.62) * len, sy + Math.sin(1.62) * len);
  g.closePath();
  g.fill();

  for (const beam of RAYS) {
    const angle = (beam.a * Math.PI) / 180;
    const half = (beam.w * Math.PI) / 180;
    const ex = sx + Math.cos(angle) * len;
    const ey = sy + Math.sin(angle) * len;
    const layers = [
      { k: 1, a: 0.34 },
      { k: 0.62, a: 0.3 },
      { k: 0.32, a: 0.36 },
    ];
    for (const layer of layers) {
      const hw = half * layer.k;
      const alpha = beam.o * layer.a;
      const grad = g.createLinearGradient(sx, sy, ex, ey);
      grad.addColorStop(0, `rgba(255, 238, 200, ${alpha})`);
      grad.addColorStop(0.28, `rgba(255, 230, 180, ${alpha * 0.78})`);
      grad.addColorStop(0.7, `rgba(255, 224, 170, ${alpha * 0.3})`);
      grad.addColorStop(1, "rgba(255, 220, 160, 0)");
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(sx, sy);
      g.lineTo(sx + Math.cos(angle - hw) * len, sy + Math.sin(angle - hw) * len);
      g.lineTo(sx + Math.cos(angle + hw) * len, sy + Math.sin(angle + hw) * len);
      g.closePath();
      g.fill();
    }
  }

  // Soften with a blur pass where Canvas2D filters are available
  try {
    if (typeof g.filter === "string") {
      const soft = document.createElement("canvas");
      soft.width = cw;
      soft.height = ch;
      const sg = soft.getContext("2d");
      if (sg) {
        sg.filter = `blur(${Math.max(4, 11 * s)}px)`;
        sg.drawImage(c, 0, 0);
        g.globalCompositeOperation = "source-over";
        g.clearRect(0, 0, cw, ch);
        g.drawImage(soft, 0, 0);
      }
    }
  } catch {
    /* filter unsupported — layered wedges still look soft */
  }

  return c;
}

/**
 * Full-viewport atmosphere layer (Canvas 2D, fixed, pointer-events: none).
 *  Light: god rays from the upper-left (≈12%, 24%), warm bloom, lens-flare ghosts, drifting dust.
 *  Dark:  moon halo, twinkling stars and pointer-reactive snow in three parallax depth layers.
 * Pauses when the tab is hidden, steps down for weak hardware, and renders a
 * single static frame under prefers-reduced-motion.
 */
export default function AtmosphereCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const root = document.documentElement;
    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduce = reduceQuery.matches;

    // Sprites
    const spWarm = makeSprite(64, (g, s) => {
      const grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      grd.addColorStop(0, "rgba(255, 238, 202, 1)");
      grd.addColorStop(0.3, "rgba(255, 224, 168, 0.62)");
      grd.addColorStop(1, "rgba(255, 214, 150, 0)");
      g.fillStyle = grd;
      g.fillRect(0, 0, s, s);
    });
    const spCool = makeSprite(64, (g, s) => {
      const grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      grd.addColorStop(0, "rgba(214, 234, 255, 0.95)");
      grd.addColorStop(0.35, "rgba(150, 194, 255, 0.42)");
      grd.addColorStop(1, "rgba(110, 160, 255, 0)");
      g.fillStyle = grd;
      g.fillRect(0, 0, s, s);
    });
    const spWhite = makeSprite(64, (g, s) => {
      const grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      grd.addColorStop(0, "rgba(255, 255, 255, 1)");
      grd.addColorStop(0.32, "rgba(238, 246, 255, 0.72)");
      grd.addColorStop(1, "rgba(220, 236, 255, 0)");
      g.fillStyle = grd;
      g.fillRect(0, 0, s, s);
    });
    const spRing = makeSprite(96, (g, s) => {
      const grd = g.createRadialGradient(s / 2, s / 2, s * 0.26, s / 2, s / 2, s * 0.48);
      grd.addColorStop(0, "rgba(220, 240, 255, 0)");
      grd.addColorStop(0.62, "rgba(200, 228, 255, 0.14)");
      grd.addColorStop(0.82, "rgba(226, 242, 255, 0.6)");
      grd.addColorStop(1, "rgba(226, 242, 255, 0)");
      g.fillStyle = grd;
      g.fillRect(0, 0, s, s);
    });

    let W = 0;
    let H = 0;
    let dpr = 1;
    let tier = 1;
    let rays: HTMLCanvasElement | null = null;
    let dusters: Dust[] = [];
    let flakes: Flake[] = [];
    let stars: Star[] = [];
    let t = 0;
    let themeTarget: number = root.dataset.theme === "dark" ? 1 : 0;
    let themeMix = themeTarget;
    let raf = 0;
    let running = false;
    let last = 0;
    let resizeTimer = 0;

    const computeTier = () => {
      const cores = navigator.hardwareConcurrency ?? 4;
      const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
      const short = Math.min(window.innerWidth, window.innerHeight);
      if (short < 720 || cores <= 4 || memory <= 4) return 0.58;
      if (cores <= 8 || memory <= 8) return 0.85;
      return 1;
    };

    const makeFlake = (layer: 0 | 1 | 2, anywhere: boolean): Flake => {
      const c = SNOW_CFG[layer];
      return {
        layer,
        x: rand(0, W),
        y: anywhere ? rand(0, H) : rand(-H * 0.15, -8),
        r: rand(c.rMin, c.rMax),
        vy: rand(c.vMin, c.vMax),
        vx: rand(-5, 5),
        phase: rand(0, TAU),
        tw: rand(0, TAU),
        alpha: rand(c.aMin, c.aMax),
        twSpeed: rand(0.8, 2.2),
      };
    };

    const seed = () => {
      dusters = Array.from({ length: Math.round(46 * tier) }, () => ({
        x: rand(0, W),
        y: rand(0, H),
        z: rand(0.35, 1),
        r: rand(1.5, 3.4),
        phase: rand(0, TAU),
        tw: rand(0, TAU),
        vx: rand(-6, 6),
        vy: rand(-10, -2),
      }));
      flakes = [];
      const counts: [0 | 1 | 2, number][] = [
        [0, Math.round(62 * tier)],
        [1, Math.round(38 * tier)],
        [2, Math.round(17 * tier)],
      ];
      for (const [layer, n] of counts) {
        for (let i = 0; i < n; i++) flakes.push(makeFlake(layer, true));
      }
      stars = Array.from({ length: Math.round(34 * tier) }, () => ({
        x: rand(0.02, 0.98) * W,
        y: rand(0.01, 0.42) * H,
        r: rand(0.5, 1.5),
        phase: rand(0, TAU),
        speed: rand(0.6, 2.2),
      }));
    };

    const drawLight = (amount: number, dt: number) => {
      if (amount <= 0.003) return;
      const sx = W * 0.12;
      const sy = H * 0.24;
      const mx = W / 2;
      const my = H / 2;

      // 1) God rays
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      if (rays) {
        const rot = Math.sin(t * 0.11) * 0.007 + (pointer.active ? pointer.nx * 0.004 : 0);
        ctx.save();
        ctx.globalAlpha = clamp(amount * (0.8 + 0.12 * Math.sin(t * 0.45)), 0, 1);
        ctx.translate(sx, sy);
        ctx.rotate(rot);
        ctx.translate(-sx, -sy);
        ctx.drawImage(rays, 0, 0, W, H);
        ctx.restore();
      }

      // 2) Sun bloom
      const bloom = Math.max(W, H) * 0.52;
      ctx.globalAlpha = clamp(amount * (0.76 + 0.12 * Math.sin(t * 0.7)), 0, 1);
      ctx.drawImage(spWarm, sx - bloom / 2, sy - bloom / 2, bloom, bloom);
      const core = 190 + 18 * Math.sin(t * 0.9);
      ctx.globalAlpha = clamp(amount * 0.72, 0, 1);
      ctx.drawImage(spWhite, sx - core / 2, sy - core / 2, core, core);

      // 3) Lens-flare ghosts along sun → center axis, nudged by the pointer
      const driftX = pointer.active ? pointer.nx * 16 : 0;
      const driftY = pointer.active ? pointer.ny * 10 : 0;
      for (const gh of GHOSTS) {
        const gx = sx + (mx - sx) * gh.s + driftX * gh.s * 0.45;
        const gy = sy + (my - sy) * gh.s + driftY * gh.s * 0.45;
        const size = Math.max(W, H) * gh.size;
        ctx.globalAlpha = clamp(amount * gh.alpha * (0.82 + 0.18 * Math.sin(t * 0.6 + gh.s * 6)), 0, 1);
        ctx.drawImage(gh.kind === "ring" ? spRing : gh.kind === "warm" ? spWarm : spCool, gx - size / 2, gy - size / 2, size, size);
      }

      // 4) Dust motes
      for (const d of dusters) {
        if (dt > 0) {
          d.x += (d.vx + Math.sin(t * 0.5 + d.phase) * 8) * dt;
          d.y += (d.vy + Math.cos(t * 0.4 + d.phase) * 4) * dt;
          if (pointer.active) {
            const dx = d.x - pointer.x;
            const dy = d.y - pointer.y;
            const d2 = dx * dx + dy * dy;
            const R = 130;
            if (d2 < R * R && d2 > 0.01) {
              const dd = Math.sqrt(d2);
              const f = (1 - dd / R) * 95 * d.z * dt;
              d.x += (dx / dd) * f;
              d.y += (dy / dd) * f;
            }
          }
          if (d.x < -20) d.x += W + 40;
          else if (d.x > W + 20) d.x -= W + 40;
          if (d.y < -20) d.y += H + 40;
          else if (d.y > H + 20) d.y -= H + 40;
          d.tw += dt * 1.3;
        }
        const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(d.tw));
        const size = d.r * (7 + d.z * 3);
        ctx.globalAlpha = clamp(amount * d.z * 0.5 * tw, 0, 1);
        ctx.drawImage(spWarm, d.x - size / 2, d.y - size / 2, size, size);
      }
      ctx.restore();
    };

    const drawDark = (amount: number, dt: number) => {
      if (amount <= 0.003) return;
      const mx = W * 0.42;
      const my = H * 0.125;

      ctx.save();
      // 1) Moon halo + twinkling stars
      ctx.globalCompositeOperation = "screen";
      const halo = Math.max(W, H) * 0.64;
      ctx.globalAlpha = clamp(amount * (0.32 + 0.05 * Math.sin(t * 0.55)), 0, 1);
      ctx.drawImage(spCool, mx - halo / 2, my - halo / 2, halo, halo);
      const haloCore = Math.max(W, H) * 0.19;
      ctx.globalAlpha = clamp(amount * 0.46, 0, 1);
      ctx.drawImage(spWhite, mx - haloCore / 2, my - haloCore / 2, haloCore, haloCore);

      for (const s of stars) {
        const tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
        const size = s.r * 6;
        ctx.globalAlpha = clamp(amount * tw * 0.85, 0, 1);
        ctx.drawImage(spWhite, s.x - size / 2, s.y - size / 2, size, size);
      }
      ctx.globalCompositeOperation = "source-over";

      // 2) Snow in three depth layers
      const wind = Math.sin(t * 0.22) * 22 + Math.sin(t * 0.61 + 1.2) * 9 + (pointer.active ? pointer.nx * 15 : 0);
      for (const f of flakes) {
        const cfg = SNOW_CFG[f.layer];
        if (dt > 0) {
          f.tw += dt * f.twSpeed;
          f.x +=
            (wind * (0.35 + f.layer * 0.4) +
              Math.sin(t * (0.9 + f.layer * 0.3) + f.phase) * (9 + f.layer * 6) * 0.6 +
              f.vx) *
            dt;
          f.y += f.vy * dt * (0.92 + 0.08 * Math.sin(f.tw));
          if (cfg.push > 0 && pointer.active) {
            const dx = f.x - pointer.x;
            const dy = f.y - pointer.y;
            const d2 = dx * dx + dy * dy;
            const R = 110 + f.layer * 48;
            if (d2 < R * R && d2 > 0.01) {
              const dd = Math.sqrt(d2);
              const force = (1 - dd / R) * (120 + f.layer * 55) * cfg.push * dt;
              f.x += (dx / dd) * force;
              f.y += (dy / dd) * force * 0.7;
            }
          }
          if (f.x < -30) f.x += W + 60;
          else if (f.x > W + 30) f.x -= W + 60;
          if (f.y > H + 20) {
            f.y = -20 - rand(0, 40);
            f.x = rand(0, W);
          } else if (f.y < -H * 0.25) {
            f.y += H + 40;
          }
        }
        const tw = 0.72 + 0.28 * Math.sin(f.tw);
        const size = f.r * (f.layer === 2 ? 6.4 : 5.4);
        ctx.globalAlpha = clamp(amount * f.alpha * tw, 0, 1);
        ctx.drawImage(spWhite, f.x - size / 2, f.y - size / 2, size, size);
        if (f.layer === 2) {
          const glow = size * 2.6;
          ctx.globalCompositeOperation = "screen";
          ctx.globalAlpha = clamp(amount * f.alpha * 0.3, 0, 1);
          ctx.drawImage(spCool, f.x - glow / 2, f.y - glow / 2, glow, glow);
          ctx.globalCompositeOperation = "source-over";
        }
      }
      ctx.restore();
    };

    const render = (dt: number) => {
      t += dt;
      ctx.clearRect(0, 0, W, H);
      if (themeMix < 0.997) drawLight(1 - themeMix, dt);
      if (themeMix > 0.003) drawDark(themeMix, dt);
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, W, H);
      if (themeMix < 0.5) drawLight(1 - themeMix, 0);
      else drawDark(themeMix, 0);
    };

    const frame = (now: number) => {
      raf = 0;
      if (!running) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      themeMix += (themeTarget - themeMix) * (1 - Math.exp(-dt * 3.2));
      if (Math.abs(themeTarget - themeMix) < 0.002) themeMix = themeTarget;
      render(dt);
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running || reduce || document.hidden) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const stop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      tier = computeTier();
      const maxDpr = W < 768 ? 1.4 : 1.75;
      dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      canvas.width = Math.max(2, Math.round(W * dpr));
      canvas.height = Math.max(2, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rays = buildRays(W, H);
      seed();
    };

    const onTheme = () => {
      themeTarget = root.dataset.theme === "dark" ? 1 : 0;
      if (reduce) {
        themeMix = themeTarget;
        drawStatic();
      }
    };
    const mo = new MutationObserver(onTheme);
    mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });

    const onReduceChange = () => {
      reduce = reduceQuery.matches;
      if (reduce) {
        stop();
        themeMix = themeTarget;
        drawStatic();
      } else {
        start();
      }
    };
    reduceQuery.addEventListener("change", onReduceChange);

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resize();
        if (reduce) drawStatic();
      }, 140);
    };
    window.addEventListener("resize", onResize);

    resize();
    if (reduce) drawStatic();
    else start();

    return () => {
      stop();
      window.clearTimeout(resizeTimer);
      mo.disconnect();
      reduceQuery.removeEventListener("change", onReduceChange);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={ref} className="atmosphere-canvas" aria-hidden="true" />;
}
