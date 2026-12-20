"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/pointer";

type Props = {
  value: number;
  suffix?: string;
  label: string;
  duration?: number;
};

/**
 * Count-up stat. Server renders the final number (works without JS); once
 * hydrated it rewinds to 0 and counts up when scrolled into view. Skipped
 * under prefers-reduced-motion.
 */
export default function CountUp({ value, suffix = "", label, duration = 1500 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    let raf = 0;
    let started = false;

    const run = () => {
      started = true;
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        setDisplay(Math.round(eased * value));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const rect = el.getBoundingClientRect();
    const inView = rect.top < window.innerHeight * 0.92 && rect.bottom > 0;
    if (inView) {
      run();
    } else {
      setDisplay(0);
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting) && !started) {
            io.disconnect();
            run();
          }
        },
        { threshold: 0.35 },
      );
      io.observe(el);
      return () => {
        io.disconnect();
        cancelAnimationFrame(raf);
      };
    }
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  return (
    <div ref={ref} className="stat" role="group" aria-label={`${value}${suffix} ${label}`}>
      <span className="stat__value" aria-hidden="true">
        {display}
        <span>{suffix}</span>
      </span>
      <span className="stat__label" aria-hidden="true">
        {label}
      </span>
    </div>
  );
}
