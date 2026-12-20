export type PointerState = {
  x: number;
  y: number;
  /** normalized -1..1 from viewport center */
  nx: number;
  ny: number;
  active: boolean;
};

export const pointer: PointerState = { x: -9999, y: -9999, nx: 0, ny: 0, active: false };

let installed = false;

/** Registers one shared pointer listener for every ambient effect on the page. */
export function installPointer() {
  if (installed || typeof window === "undefined") return;
  installed = true;

  const setFromEvent = (e: PointerEvent | MouseEvent) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.nx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ny = (e.clientY / window.innerHeight) * 2 - 1;
    pointer.active = true;
  };

  window.addEventListener("pointermove", setFromEvent, { passive: true });
  window.addEventListener("pointerdown", setFromEvent, { passive: true });
  document.addEventListener("mouseleave", () => {
    pointer.active = false;
    pointer.x = -9999;
    pointer.y = -9999;
  });
}

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeOutCubic = (p: number) => 1 - Math.pow(1 - p, 3);

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function isCoarsePointer() {
  return typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
}

export function isFinePointer() {
  return typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;
}
