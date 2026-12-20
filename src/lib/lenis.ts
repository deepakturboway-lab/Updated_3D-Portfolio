import type Lenis from "lenis";

/** Shared handle so modals can pause smooth scrolling while open. */
export const lenisRef: { current: Lenis | null } = { current: null };

export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenisRef.current) {
    lenisRef.current.scrollTo(el, { offset: id === "home" ? 0 : -84, duration: 1.35 });
  } else {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}
