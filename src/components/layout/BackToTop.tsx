"use client";

import { scrollToSection } from "@/lib/lenis";

/** Smooth-scrolls back to the hero; respects reduced motion (instant jump). */
export default function BackToTop() {
  return (
    <button type="button" className="footer__top" onClick={() => scrollToSection("home")}>
      Back to top <span aria-hidden="true">↑</span>
    </button>
  );
}
