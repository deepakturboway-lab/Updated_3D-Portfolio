"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { isCoarsePointer, prefersReducedMotion } from "@/lib/pointer";

type Props = {
  children: ReactNode;
  className?: string;
  /** Maximum rotation in degrees on each axis. */
  max?: number;
};

/**
 * Pointer-reactive 3D tilt. Writes transforms straight to the DOM (no React
 * re-renders) and also exposes `--mx` / `--my` for sheen highlights.
 * Skipped on touch devices and under prefers-reduced-motion.
 */
export default function Tilt({ children, className, max = 5 }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (isCoarsePointer() || prefersReducedMotion()) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let raf = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;

    const apply = () => {
      raf = 0;
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;
      el.style.transform = `perspective(1100px) rotateX(${(-cy * max).toFixed(2)}deg) rotateY(${(cx * max).toFixed(2)}deg)`;
      if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) {
        raf = requestAnimationFrame(apply);
      } else {
        if (tx === 0 && ty === 0) el.style.transform = "";
      }
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      tx = Math.max(-1, Math.min(1, (px - 0.5) * 2));
      ty = Math.max(-1, Math.min(1, (py - 0.5) * 2));
      el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      kick();
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
      kick();
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.style.transform = "";
    };
  }, [max]);

  return (
    <div ref={ref} className={`tilt ${className ?? ""}`}>
      {children}
    </div>
  );
}
