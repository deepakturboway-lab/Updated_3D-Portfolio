import type { Project } from "@/content/site";

/**
 * Four hand-built, animated CSS/SVG art scenes — one per project — so the
 * work section never depends on stock mockups. Purely decorative.
 */
export default function ProjectArt({ variant }: { variant: Project["art"] }) {
  if (variant === "vision") {
    return (
      <div className="project-art art--vision" aria-hidden="true">
        <span className="v-orbit v-orbit--1" />
        <span className="v-orbit v-orbit--2" />
        <span className="v-orbit v-orbit--3" />
        <span className="v-ring" />
        <span className="v-iris" />
        <span className="v-core" />
        <span className="v-scan" />
        <span className="v-card v-card--a" />
        <span className="v-card v-card--b" />
        <span className="v-card v-card--c" />
        <span className="v-horizon" />
      </div>
    );
  }

  if (variant === "pulse") {
    return (
      <div className="project-art art--pulse" aria-hidden="true">
        <span className="p-grid" />
        <svg className="p-line" viewBox="0 0 400 140" preserveAspectRatio="none">
          <path
            d="M0 86 H70 L86 86 L96 64 L108 108 L120 34 L134 96 L146 82 H190 L204 82 L214 70 L226 92 L238 86 H290 L304 86 L314 60 L326 104 L338 40 L350 92 H400"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
          />
        </svg>
        <div className="p-bars">
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <span className="p-ring p-ring--a" />
        <span className="p-ring p-ring--b" />
        <span className="p-chip p-chip--pos">+ 0.82 positive</span>
        <span className="p-chip p-chip--neg">− 0.41 flagged</span>
      </div>
    );
  }

  if (variant === "nova") {
    return (
      <div className="project-art art--nova" aria-hidden="true">
        <span className="n-grid" />
        <span className="n-mark n-mark--a">N</span>
        <span className="n-mark n-mark--b">N</span>
        <span className="n-ast" />
        <div className="n-swatches">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <span className="n-type">
          Nova<em>Identity</em>
        </span>
      </div>
    );
  }

  return (
    <div className="project-art art--tide" aria-hidden="true">
      <span className="t-sun" />
      <span className="t-skyline" />
      <div className="t-wave t-wave--1" />
      <div className="t-wave t-wave--2" />
      <div className="t-wave t-wave--3" />
      <span className="t-glint" />
      <span className="t-bubble t-bubble--a" />
      <span className="t-bubble t-bubble--b" />
    </div>
  );
}
