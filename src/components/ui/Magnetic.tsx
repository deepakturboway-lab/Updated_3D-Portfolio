"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { isCoarsePointer, prefersReducedMotion } from "@/lib/pointer";

type Props = {
  children: ReactNode;
  className?: string;
  /** 0.3 = gentle, 0.5 = playful */
  strength?: number;
};

/**
 * Magnetic wrapper: children drift toward the pointer while it hovers nearby.
 * Direct DOM writes only; disabled for touch and reduced-motion visitors.
 */
export default function Magnetic({ children, className, strength = 0.32 }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (isCoarsePointer() || prefersReducedMotion()) return;

    let raf = 0;
    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;

    const apply = () => {
      raf = 0;
      cx += (tx - cx) * 0.2;
      cy += (ty - cy) * 0.2;
      el.style.transform = `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0)`;
      if (Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05) {
        raf = requestAnimationFrame(apply);
      } else if (tx === 0 && ty === 0) {
        el.style.transform = "";
      }
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      const mx = r.left + r.width / 2;
      const my = r.top + r.height / 2;
      const dx = e.clientX - mx;
      const dy = e.clientY - my;
      const dist = Math.hypot(dx, dy);
      const radius = Math.max(r.width, r.height) * 0.9 + 28;
      if (dist < radius) {
        const pull = 1 - dist / radius;
        tx = dx * strength * pull;
        ty = dy * strength * pull;
      } else {
        tx = 0;
        ty = 0;
      }
      kick();
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
      kick();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      el.style.transform = "";
    };
  }, [strength]);

  return (
    <div ref={ref} className={`magnetic ${className ?? ""}`} style={{ display: "inline-flex", willChange: "transform" }}>
      {children}
    </div>
  );
}
