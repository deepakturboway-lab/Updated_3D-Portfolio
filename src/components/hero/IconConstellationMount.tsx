"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, type CSSProperties } from "react";
import { heroIcons } from "@/content/site";
import BrandIcon from "@/components/ui/BrandIcon";
import { prefersReducedMotion } from "@/lib/pointer";

const IconConstellation = dynamic(() => import("./IconConstellation"), {
  ssr: false,
  loading: () => null,
});

/** Lightweight CSS fallback: floating 3D-styled tiles around the card. */
function IconFloaters() {
  return (
    <div className="icon-floaters" aria-hidden="true">
      {heroIcons.map((item, i) => (
        <span
          key={item.id}
          className={`mini-tile mini-tile--${i}`}
          style={{ "--tile": item.tile, "--logo": item.logo } as CSSProperties}
        >
          <BrandIcon id={item.id} />
        </span>
      ))}
    </div>
  );
}

/**
 * Decides how the hero icon constellation is delivered:
 *  - Desktop (≥1024px, fine pointer, ≥4 cores, WebGL available, motion allowed)
 *    → true-3D React Three Fiber canvas, client-loaded only.
 *  - Everything else (mobile, touch, reduced motion, no WebGL) → CSS floaters.
 */
export default function IconConstellationMount() {
  const [webgl, setWebgl] = useState<boolean | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (pointer: fine) and (hover: hover)");
    const decide = () => {
      const cores = navigator.hardwareConcurrency ?? 8;
      let hasGl = true;
      try {
        const probe = document.createElement("canvas");
        hasGl = Boolean(probe.getContext("webgl2") || probe.getContext("webgl"));
      } catch {
        hasGl = false;
      }
      setWebgl(mq.matches && !prefersReducedMotion() && cores >= 4 && hasGl);
    };
    decide();
    mq.addEventListener?.("change", decide);
    return () => mq.removeEventListener?.("change", decide);
  }, []);

  if (webgl === null) return null;
  return webgl ? <IconConstellation /> : <IconFloaters />;
}
