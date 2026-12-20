"use client";

import { useEffect, useState } from "react";
import { prefersReducedMotion } from "@/lib/pointer";

type Phase = "visible" | "leaving" | "gone";

/**
 * Short one-shot opening curtain. Plays once per browser session and is skipped
 * entirely for prefers-reduced-motion.
 *
 * The curtain is server-rendered so first-time visitors never see the hero
 * flash before it appears. The inline head script adds `.intro-off` to <html>
 * before first paint for repeat visitors / reduced motion (CSS hides it), and
 * this component then unmounts it as soon as effects run.
 */
export default function Intro() {
  const [phase, setPhase] = useState<Phase>("visible");

  useEffect(() => {
    const root = document.documentElement;
    const reduce = prefersReducedMotion();
    let seen = root.classList.contains("intro-off");
    if (!seen) {
      try {
        seen = window.sessionStorage.getItem("dr-intro-seen") === "1";
      } catch {
        seen = false;
      }
    }
    if (reduce || seen) {
      setPhase("gone");
      return;
    }

    try {
      window.sessionStorage.setItem("dr-intro-seen", "1");
    } catch {
      /* ignore */
    }

    // If hydration took so long that the visitor already waited on the curtain,
    // unmount it right away (the CSS `introLift` animation has already lifted it).
    if (performance.now() > 2400) {
      setPhase("gone");
      return;
    }

    let goneTimer = 0;
    const leaveTimer = window.setTimeout(() => {
      setPhase("leaving");
      // Chain the unmount timer from the visible fade so a stalled main thread
      // can never skip the fade-out transition.
      goneTimer = window.setTimeout(() => setPhase("gone"), 720);
    }, 1150);

    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(goneTimer);
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div className={`intro ${phase === "leaving" ? "is-leaving" : ""}`} aria-hidden="true">
      <div className="intro__inner">
        <span className="intro__eyebrow">Glass Horizon · Portfolio 2026</span>
        <span className="intro__name">
          DEEPAK <em>R</em>
        </span>
        <span className="intro__bar">
          <span className="intro__bar-fill" />
        </span>
      </div>
    </div>
  );
}
