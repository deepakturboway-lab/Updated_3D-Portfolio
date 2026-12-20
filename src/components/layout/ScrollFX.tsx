"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { installPointer, prefersReducedMotion } from "@/lib/pointer";
import { lenisRef, scrollToSection } from "@/lib/lenis";

/**
 * One client controller for:
 *  - shared pointer tracking
 *  - Lenis smooth scrolling driven by the GSAP ticker
 *  - GSAP ScrollTrigger scroll-scrubbed parallax (background + hero copy/card)
 *  - one-shot reveal animations for `[data-reveal]` elements
 *  - smooth in-page anchor navigation
 * Nothing here re-renders React; under prefers-reduced-motion everything is
 * skipped and content stays fully visible.
 */
export default function ScrollFX() {
  useEffect(() => {
    installPointer();
    const root = document.documentElement;
    const reduce = prefersReducedMotion();
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    let lenis: Lenis | null = null;
    let tickerFn: ((time: number) => void) | null = null;
    let ctx: gsap.Context | null = null;
    let removeRefresh: (() => void) | null = null;
    let revealLate = 0;

    if (!reduce) {
      root.classList.add("js-motion");
      lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, touchMultiplier: 1.5, smoothWheel: true });
      lenisRef.current = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      tickerFn = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(tickerFn);
      gsap.ticker.lagSmoothing(0);

      try {
        const heroTrigger = () => ({
          trigger: "#home",
          start: "top top",
          end: "bottom top",
          scrub: true,
        });

        ctx = gsap.context(() => {
          // Hero scroll-scrubbed parallax
          gsap.to("[data-bg-inner]", { yPercent: 5, ease: "none", scrollTrigger: heroTrigger() });
          gsap.to("[data-hero-copy]", { yPercent: -7, ease: "none", scrollTrigger: heroTrigger() });
          gsap.to("[data-hero-visual]", { yPercent: 8, ease: "none", scrollTrigger: heroTrigger() });

          // Section reveals — play once as each element enters the viewport.
          // `.is-revealed` keeps the element visible after we clear the inline
          // GSAP styles (the CSS hidden state only applies without the class).
          gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
            const delay = parseFloat(el.dataset.revealDelay ?? "0");
            gsap.fromTo(
              el,
              { opacity: 0, y: 30 },
              {
                opacity: 1,
                y: 0,
                duration: 1,
                ease: "power3.out",
                delay,
                scrollTrigger: { trigger: el, start: "top 90%", once: true },
                onComplete: () => {
                  el.classList.add("is-revealed");
                  gsap.set(el, { clearProps: "opacity,transform,translate,rotate,scale" });
                },
              },
            );
          });
          ScrollTrigger.sort();
        });

        // Deep links / restored scroll positions: anything already inside or
        // above the viewport once fonts settle is revealed immediately instead
        // of waiting for a scroll trigger that may have been skipped.
        revealLate = window.setTimeout(() => {
          document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-revealed)").forEach((el) => {
            if (el.getBoundingClientRect().top > window.innerHeight * 0.9) return;
            el.classList.add("is-revealed");
            gsap.getTweensOf(el).forEach((tween) => {
              const st = (tween as gsap.core.Tween & { scrollTrigger?: ScrollTrigger }).scrollTrigger;
              st?.kill();
              tween.kill();
            });
            gsap.set(el, { clearProps: "opacity,transform,translate,rotate,scale" });
          });
          ScrollTrigger.refresh();
        }, 1000);
      } catch (error) {
        console.warn("[ScrollFX] animation setup failed, showing static content.", error);
        root.classList.remove("js-motion");
      }

      // Recalculate trigger positions once late resources settle
      const refresh = () => ScrollTrigger.refresh();
      const onLoad = () => refresh();
      window.addEventListener("load", onLoad);
      const fonts = document.fonts;
      if (fonts?.ready) fonts.ready.then(refresh).catch(() => {});
      const late = window.setTimeout(refresh, 700);
      removeRefresh = () => {
        window.removeEventListener("load", onLoad);
        window.clearTimeout(late);
      };
    }

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const target = event.target as HTMLElement | null;
      const link = target?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute("href");
      if (!hash || hash.length < 2) return;
      const el = document.getElementById(hash.slice(1));
      if (!el) return;
      event.preventDefault();
      scrollToSection(hash.slice(1));
      window.history.replaceState(null, "", hash);
    };
    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onClick);
      removeRefresh?.();
      window.clearTimeout(revealLate);
      ctx?.revert();
      if (tickerFn) gsap.ticker.remove(tickerFn);
      gsap.ticker.lagSmoothing(500, 33);
      lenis?.destroy();
      lenisRef.current = null;
      root.classList.remove("js-motion");
    };
  }, []);

  return null;
}
