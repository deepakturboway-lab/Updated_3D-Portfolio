"use client";

import { useEffect, useRef } from "react";
import { pointer, prefersReducedMotion } from "@/lib/pointer";

type MaskData = { cols: number; rows: number; aspect: number; data: string };

let maskPromise: Promise<MaskData | null> | null = null;
function loadMask() {
  if (!maskPromise) {
    maskPromise = fetch("/images/portrait-mask.json")
      .then((r) => (r.ok ? (r.json() as Promise<MaskData>) : null))
      .catch(() => null);
  }
  return maskPromise;
}

type Flake = {
  x: number;
  y: number;
  z: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
  tw: number;
  lander: boolean;
  state: 0 | 1 | 2;
  restT: number;
  restDur: number;
  slide: number;
};

const TAU = Math.PI * 2;
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Eye centres in portrait-normalised coordinates (measured on the trimmed cutout). */
const EYES = [
  { x: 0.419, y: 0.187 },
  { x: 0.535, y: 0.187 },
];

/**
 * Card-scale snow system for the hero portrait (active only in dark mode).
 * Flakes fall in two depth planes (back canvas behind the cutout, front canvas
 * above it), collide with the real silhouette via the precomputed alpha mask
 * `portrait-mask.json`, settle / slide / melt, get pushed by the pointer, and
 * stay off the eyes (flakes never settle on or glow over them).
 */
export default function SnowOverlay({ active }: { active: boolean }) {
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const back = backRef.current;
    const front = frontRef.current;
    if (!back || !front) return;
    const bctx = back.getContext("2d");
    const fctx = front.getContext("2d");
    if (!bctx || !fctx) return;

    if (!active || prefersReducedMotion()) {
      bctx.clearRect(0, 0, back.width, back.height);
      fctx.clearRect(0, 0, front.width, front.height);
      return;
    }

    const frame = back.parentElement;
    if (!frame) return;

    let disposed = false;
    let mask: MaskData | null = null;
    void loadMask().then((m) => {
      if (!disposed) mask = m;
    });

    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let last = performance.now();
    let t = 0;
    let frameNo = 0;
    let visible = true;
    let hidden = document.hidden;
    let flakes: Flake[] = [];
    let rect = frame.getBoundingClientRect();

    // Soft snowflake sprite, drawn once
    const sprite = document.createElement("canvas");
    sprite.width = 48;
    sprite.height = 48;
    {
      const g = sprite.getContext("2d");
      if (g) {
        const grd = g.createRadialGradient(24, 24, 0, 24, 24, 24);
        grd.addColorStop(0, "rgba(255,255,255,1)");
        grd.addColorStop(0.34, "rgba(233,244,255,0.72)");
        grd.addColorStop(1, "rgba(214,234,255,0)");
        g.fillStyle = grd;
        g.fillRect(0, 0, 48, 48);
      }
    }

    const solid = (nx: number, ny: number) => {
      if (!mask) return false;
      if (nx < 0 || nx >= 1 || ny < 0 || ny >= 1) return false;
      const cx = Math.floor(nx * mask.cols);
      const cy = Math.floor(ny * mask.rows);
      return mask.data.charCodeAt(cy * mask.cols + cx) === 49;
    };
    const solidPx = (x: number, y: number) => solid(x / w, y / h);
    const nearEye = (nx: number, ny: number) => {
      for (const e of EYES) {
        const dx = nx - e.x;
        const dy = (ny - e.y) * (h / w);
        if (dx * dx + dy * dy < 0.0064) return true;
      }
      return false;
    };

    const spawn = (f: Flake, initial: boolean) => {
      f.x = rand(-0.04 * w, 1.04 * w);
      f.y = initial ? rand(-0.08 * h, 0.98 * h) : rand(-0.16 * h, -0.02 * h);
      f.z = rand(0.32, 1);
      f.r = 1.0 + (f.z - 0.32) * 2.2;
      f.vy = (24 + f.z * 44) * (h < 380 ? 0.72 : 1);
      f.vx = rand(-5, 5);
      f.phase = rand(0, TAU);
      f.tw = rand(0, TAU);
      f.lander = Math.random() < 0.5;
      f.state = 0;
      f.restT = 0;
      f.restDur = rand(1.2, 2.8);
      f.slide = 0;
    };

    const makeFlake = (initial: boolean): Flake => {
      const f: Flake = {
        x: 0,
        y: 0,
        z: 1,
        r: 1.5,
        vy: 40,
        vx: 0,
        phase: 0,
        tw: 0,
        lander: true,
        state: 0,
        restT: 0,
        restDur: 2,
        slide: 0,
      };
      spawn(f, initial);
      return f;
    };

    const resize = () => {
      rect = frame.getBoundingClientRect();
      const cw = Math.max(1, Math.round(frame.clientWidth));
      const ch = Math.max(1, Math.round(frame.clientHeight));
      if (cw === w && ch === h && flakes.length > 0) return;
      w = cw;
      h = ch;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      back.width = Math.round(w * dpr);
      back.height = Math.round(h * dpr);
      front.width = Math.round(w * dpr);
      front.height = Math.round(h * dpr);
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = w < 320 ? 26 : Math.round(44 * clamp(w / 370, 0.65, 1));
      flakes = Array.from({ length: count }, () => makeFlake(true));
    };

    const draw = () => {
      bctx.clearRect(0, 0, w, h);
      fctx.clearRect(0, 0, w, h);

      for (const f of flakes) {
        const isBack = f.z < 0.58;
        const g = isBack ? bctx : fctx;
        let alpha = (0.35 + ((f.z - 0.32) / 0.68) * 0.62) * (isBack ? 0.6 : 1);
        let rr = f.r * (isBack ? 0.9 : 1.15);
        const x = f.x;
        const y = f.y;

        if (f.state === 1) {
          // Settled snow cap resting on hair / shoulders
          g.globalAlpha = clamp(alpha + 0.2, 0, 1);
          const capW = rr * 1.5;
          const capH = rr * 0.82;
          g.beginPath();
          g.ellipse(x, y, capW, capH, 0, Math.PI, TAU);
          g.fillStyle = "rgba(255,255,255,0.95)";
          g.fill();
          g.beginPath();
          g.ellipse(x, y + capH * 0.12, capW * 1.1, capH * 0.42, 0, 0, TAU);
          g.fillStyle = "rgba(196,224,255,0.48)";
          g.fill();
        } else if (f.state === 2) {
          // Melting into the fabric
          const p = clamp((f.restT - f.restDur) / 0.85);
          alpha *= 1 - p;
          rr *= 1 - p * 0.72;
          if (alpha > 0.012) {
            g.globalAlpha = clamp(alpha + 0.15, 0, 1);
            g.beginPath();
            g.ellipse(x, y, rr * 1.45 * (1 - p * 0.3), rr * 0.6, 0, 0, TAU);
            g.fillStyle = "rgba(255,255,255,0.9)";
            g.fill();
          }
        } else {
          // Falling flake
          const tw = 0.78 + 0.22 * Math.sin(f.tw);
          const size = rr * 6;
          g.globalAlpha = clamp(alpha * tw * 0.82, 0, 1);
          g.drawImage(sprite, x - size / 2, y - size / 2, size, size);
        }
      }
      bctx.globalAlpha = 1;
      fctx.globalAlpha = 1;
    };

    const update = (dt: number) => {
      t += dt;
      frameNo++;
      if (pointer.active || frameNo % 30 === 0) rect = frame.getBoundingClientRect();
      const px = pointer.active ? pointer.x - rect.left : -9999;
      const py = pointer.active ? pointer.y - rect.top : -9999;
      const wind = Math.sin(t * 0.4) * 14 + Math.sin(t * 0.95 + 1.1) * 5;

      for (const f of flakes) {
        f.tw += dt * (1.4 + f.z * 1.6);
        if (f.state === 0) {
          const wob = Math.sin(t * 1.5 + f.phase) * 11;
          f.x += (wind * (0.4 + f.z * 0.8) * 0.42 + wob * 0.45 + f.vx) * dt;
          f.y += f.vy * dt;
          if (px > -300) {
            const dx = f.x - px;
            const dy = f.y - py;
            const d2 = dx * dx + dy * dy;
            const R = 64 + f.z * 58;
            if (d2 < R * R && d2 > 0.01) {
              const d = Math.sqrt(d2);
              const force = (1 - d / R) * 150 * f.z * dt;
              f.x += (dx / d) * force;
              f.y += (dy / d) * force * 0.55;
            }
          }
          if (f.x < -12) f.x += w + 24;
          else if (f.x > w + 12) f.x -= w + 24;

          if (f.lander && f.y > 0 && f.y < h * 0.985 && mask) {
            if (solidPx(f.x, f.y + f.r) && !nearEye(f.x / w, f.y / h)) {
              const leftOccupied = solidPx(f.x - 3.5, f.y + 1.5);
              const rightOccupied = solidPx(f.x + 3.5, f.y + 1.5);
              f.slide = leftOccupied && !rightOccupied ? 1 : !leftOccupied && rightOccupied ? -1 : 0;
              f.state = 1;
              f.restT = 0;
              f.restDur = rand(1.2, 2.8);
            }
          }
          if (f.y > h + 10) spawn(f, false);
        } else if (f.state === 1) {
          f.restT += dt;
          if (f.slide !== 0) {
            f.x += f.slide * 14 * dt;
            f.y += 1.5 * dt;
            if (!solidPx(f.x + f.slide * 2.5, f.y + f.r) || nearEye(f.x / w, f.y / h)) {
              // Slid off the silhouette → let it fall again
              f.state = 0;
              f.y += 1.5;
              f.vy = 20 + f.z * 24;
            }
          }
          if (f.state === 1 && f.restT > f.restDur) f.state = 2;
        } else {
          f.restT += dt;
          if (f.restT > f.restDur + 0.85) spawn(f, false);
        }
      }
    };

    const frameFn = (now: number) => {
      raf = 0;
      if (disposed || !visible || hidden) return;
      const dt = Math.min(0.04, Math.max(0.001, (now - last) / 1000));
      last = now;
      update(dt);
      draw();
      raf = requestAnimationFrame(frameFn);
    };

    const start = () => {
      if (raf || disposed || hidden || !visible) return;
      last = performance.now();
      raf = requestAnimationFrame(frameFn);
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const ro = new ResizeObserver(() => resize());
    ro.observe(frame);
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
        if (visible) start();
        else stop();
      },
      { threshold: 0.05 },
    );
    io.observe(frame);
    const onVis = () => {
      hidden = document.hidden;
      if (hidden) stop();
      else start();
    };
    document.addEventListener("visibilitychange", onVis);

    resize();
    draw();
    start();

    return () => {
      disposed = true;
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      bctx.setTransform(1, 0, 0, 1, 0, 0);
      fctx.setTransform(1, 0, 0, 1, 0, 0);
      bctx.clearRect(0, 0, back.width, back.height);
      fctx.clearRect(0, 0, front.width, front.height);
    };
  }, [active]);

  return (
    <>
      <canvas ref={backRef} className="snow-canvas snow-canvas--back" aria-hidden="true" />
      <canvas ref={frontRef} className="snow-canvas snow-canvas--front" aria-hidden="true" />
    </>
  );
}
