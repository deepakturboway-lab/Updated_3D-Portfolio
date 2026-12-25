# AGENTS.md — working on Glass Horizon

Guidance for future agents / contributors editing this repository. Read `README.md` first for the product tour.

## Commands

```bash
npm run dev                                   # Next.js dev server
npm run build                                 # production build + type check + lint
npm run start -- -p 3100                      # serve production build on port 3100
node scripts/prepare-assets.mjs               # regenerate public/images + src/content/assets.ts
node scripts/export-icons.mjs                 # regenerate src/content/icon-paths.ts
node scripts/make-og.mjs                      # regenerate public/og.jpg
node scripts/qa.mjs  http://localhost:3100 D:/tmp/shots    # screenshots + console log check
node scripts/qa2.mjs http://localhost:3100 D:/tmp/shots2   # interaction checks
node scripts/check-portrait-theme.mjs http://localhost:3100 D:/tmp/shots-portrait  # light/dark portrait swap check
```

- `next/font/google` fetches Fraunces + Manrope at build time. A cold build on an offline machine fails — the
  fonts are already cached in `.next/cache` for warm builds, or switch `src/app/layout.tsx` to `next/font/local`.
- QA scripts expect a locally installed Chrome (`CHROME_PATH` overrides `C:/Program Files/Google/Chrome/Application/chrome.exe`).
  No Playwright browser download is needed.
- `npm run lint` maps to `next lint` (deprecated in Next 15 but functional). The build already runs ESLint + TS.
- **Git + GitHub:** git is at `D:\tools\MinGit\cmd\git.exe` and GitHub CLI at `D:\tools\gh\bin\gh.exe` (both appended
  to the user PATH; `gh` is logged in as `deepakturboway-lab`). The repo is initialised on `main` and tracks
  `origin` → https://github.com/deepakturboway-lab/Updated_3D-Portfolio (public). `.env.local`, `.vercel`, `.next`,
  `node_modules` and `*.tsbuildinfo` are ignored. The Vercel project is **not** connected to GitHub yet — deploys go
  through the Vercel CLI (below).
- **Vercel deployment** (production: `https://deepak-portfolio-navy.vercel.app`, project `deepak-portfolio`, team
  `deepak9`). The directory is linked via `.vercel/project.json` and the machine is logged in. Deploy with:
  `D:\vercel-cli\node_modules\.bin\vercel.cmd deploy --prod --yes` (CLI lives outside the project in `D:\vercel-cli`
  because C: is full). `NEXT_PUBLIC_SITE_URL` is set in Vercel for Production/Preview; the `metadataBase` fallback
  in `src/app/layout.tsx` matches the live URL. See README "Deploying to Vercel".

## Hard invariants (don't break these)

1. **Reveal visibility.** `html.js-motion [data-reveal]:not(.is-revealed) { opacity: 0; transform: translate3d(0,30px,0) }`
   in `src/styles/base.css`, paired with `ScrollFX.tsx` which adds `.is-revealed` in each reveal tween's `onComplete`
   *before* clearing inline GSAP props, plus a 1 s safety net for deep links / restored scroll. If you remove
   `clearProps` handling or the `.is-revealed` guard, sections turn invisible after animating.
2. **No nested backdrop-filter dependence.** `.nav-shell` already owns a backdrop-filter. Children that overlap hero
   content (e.g. `.mobile-menu`) must use an opaque/mostly opaque background, not their own translucent blur.
   `.project-dialog[open]` is top-layer so it *can* use backdrop-filter.
3. **Theme-aware portraits.** Light mode shows the uploaded studio photo (`.portrait-img--light`, source
   `design/reference/portrait-light.jpg` → `portrait-light-864/432.webp`, opaque 3:4, `object-fit: cover` full-bleed
   in the 900:1367 frame); dark mode shows the transparent cutout (`.portrait-img--dark` → `portrait-900/360.webp`).
   Both stay mounted and CSS `[data-theme="dark"]` swaps them before first paint — do not swap `src` in React
   (hydration flash). **Never transform `.portrait-img--dark`** (no scale/translate/zoom) inside `.portrait-frame`,
   and keep the portrait's eyes natural — no glint/sparkle overlays (the old `.eye-glint` layer at z 5 was removed
   on purpose, as was `SnowOverlay`'s eye brightening/sparkle). `EYES` in `SnowOverlay.tsx` (viewer-left
   ≈ 41.9% x / 18.65% y, viewer-right ≈ 53.5% x / 18.65% y of the trimmed 900×1367 frame) only keeps snow from
   settling on the eyes; the alpha mask JSON assumes the same trimmed cutout frame (it is not used in light mode).
   Re-run `prepare-assets.mjs` if either portrait file changes. `Nav.tsx`'s `.avatar-chip` mirrors the swap with
   `.avatar-img--light` / `.avatar-img--dark`.
4. **Theme + intro no-flash script** in `layout.tsx` must keep writing `data-theme` + `color-scheme`, adding `js-motion`
   only when `prefers-reduced-motion` is not `reduce`, and adding `intro-off` when motion is reduced or
   `sessionStorage["dr-intro-seen"] === "1"` (CSS `.intro-off .intro { display:none }` hides the server-rendered
   curtain before first paint; `Intro.tsx` then unmounts it). `ThemeProvider` picks the theme up from `<html data-theme>`.
5. **Client-only R3F.** `IconConstellation` is imported via `next/dynamic(..., { ssr: false })` inside the client
   component `IconConstellationMount.tsx`. Keep the capability gate (≥1024 px, fine pointer + hover, ≥4 cores, WebGL,
   no reduced motion) and the synthetic `resize` dispatches at 70 ms / 320 ms after mount. Everything else falls back
   to `.icon-floaters`.
6. **Pointer / motion helpers.** Use `src/lib/pointer.ts` (`pointer` shared state installed once by `ScrollFX`,
   `prefersReducedMotion`, `isCoarsePointer`). `Tilt`, `Magnetic`, `AtmosphereCanvas`, `SnowOverlay` and
   `IconConstellation` all guard against coarse pointers / reduced motion.
7. **RAF hygiene.** Every canvas loop must stop on `document.hidden` and when off-screen/unmounted, and clean up
   observers, timeouts and event listeners. AtmosphereCanvas pauses via `visibilitychange`; SnowOverlay adds an
   `IntersectionObserver` on the card.

## Styling conventions

- Components use **semantic class names** (`.hero__title`, `.project-card__inner`, …) defined in `src/styles/*.css`.
  Tailwind v4 is installed for the token/reset layer (`@import "tailwindcss"` in `globals.css`) but markup does not
  use utility classes — match the existing pattern instead of adding ad-hoc utilities.
- Design tokens live in `src/styles/base.css` (`--ink`, `--ink-2`, `--ink-3`, `--accent`, `--accent-soft`,
  `--accent-ring`, `--accent-ink`, `--chip-veil`, `--lite-veil`, `--panel-veil`, `--card-veil`, `--nav-bg`,
  `--border`, `--border-soft`, `--hairline`, `--shadow-*`, `--ease`, `--ease-soft`, `--glow-accent`, `--sun`).
  Dark values are overridden under `[data-theme="dark"]`.
- Glass tiers: `.glass-panel` (nav/dialog-style 26 px blur), `.glass-card` (profile card 20 px blur),
  `.glass-chip` (14 px blur), `.glass-lite` (blur-free inner cards), `.glass-veil` + `.section-panel` (sections).
  Avoid nesting blur inside blur; inner surfaces use `.glass-lite`.
- Every section follows `section.section > .section-panel.glass-veil > header.section-head[data-reveal] + body`.
- Motion CSS: keyframes live next to their components; base.css's reduced-motion block zeroes durations globally.

## Content map

- All copy/data: `src/content/site.ts` (`site`, `skillGroups`, `heroIcons`, `projects`, `experience`,
  `education`, `certifications`, `socialLinks`, `seo`, helpers). Avoid hardcoding copy in components unless it is
  generic UI chrome (buttons, labels, aria text).
- Brand glyphs: `src/content/icon-paths.ts` → `BRAND_ICONS[id] = { title, hex, path }`. Simple Icons slugs are
  mapped in `scripts/export-icons.mjs`; glyphs that Simple Icons no longer ships (OpenAI, Photoshop, Illustrator,
  Canva, VS Code, LinkedIn) are stored as SVGs in `design/legacy-icons/` and read from there by the script.
  Email/phone have no brand glyph — `SocialIcon` draws inline SVGs.
- `Project["art"]` selects a `ProjectArt` scene (`vision | pulse | nova | tide`), all pure CSS/SVG in
  `src/styles/sections.css` (`art--vision`, `art--pulse`, `art--nova`, `art--tide`).
  `Project["stack"]` ids must exist in `BRAND_ICONS`.

## Interaction inventory

| Component | Behaviour | Guardrails |
| --- | --- | --- |
| `ScrollFX` | Lenis + GSAP ticker, ScrollTrigger hero parallax, `[data-reveal]` one-shot reveals, anchor click interception → `scrollToSection` | Skipped entirely under reduced motion; try/catch removes `js-motion` on failure |
| `Nav` | scroll progress bar, scroll-spy active link, `is-scrolled`, avatar chip after hero, mobile sheet menu | closes on Escape, link click, resize > 920 px |
| `ThemeToggle` / `ThemeProvider` | circular View Transition reveal from click origin, persists `dr-theme` | keyboard clicks use button centre; falls back without View Transitions API; instant swap for reduced motion |
| `Skills` | filter tabs All / AI-ML / Web / Design / Tools; tiles re-animate via `animation: tileIn` keyed by filter | `aria-pressed`, live count |
| `Projects` | native `<dialog>.showModal()`, Lenis stop/start, backdrop click + Esc close | restores `documentElement.style.overflow` |
| `Contact` | copy-email button (`navigator.clipboard`, falls back to `mailto:`), magnetic CTAs | timer cleaned up |
| `Journey` | server component reading `experience`, `education`, `certifications` | — |
| `About` | `CountUp` stats (server renders final number, hydrates and counts when scrolled into view) | skipped under reduced motion |
| `Footer` | `LocalTime` (Asia/Kolkata, updates every 30 s), `BackToTop` → `scrollToSection("home")` | clock rendered after mount to avoid hydration mismatch |

## Known gotchas

- `Tilt` reads/writes `--mx` / `--my` plus inline `transform`; don't attach CSS transitions to `.tilt` transforms.
- `hero.css` hides `.icon-stage` under 560 px; `.icon-floaters` is the fallback everywhere the R3F gate fails.
- `ThemeProvider` starts with `theme="light", mounted=false` for SSR. Components that change visuals by theme
  (ProfileCard → SnowOverlay) must compute `dark = mounted && theme === "dark"` to avoid hydration mismatches.
  Image swaps (ProfileCard, Nav avatar) are pure CSS on `[data-theme="dark"]`, not React conditionals, so first
  paint is already correct.
- Snow overlay canvases keep the browser default 300×150 backing store until dark mode activates; the effect sizes
  them via `ResizeObserver`/`resize()` (desktop `376×571`, mobile `304×462`).
- `scripts/check-portrait-theme.mjs` clicks the real `.theme-toggle`; headless SwiftShader View Transitions can
  take several seconds to run the callback, so the script waits on `data-theme` instead of a fixed timeout.
- `ScrollToSection` adds `-84px` offset (anchor scroll margin is 92 px) except for `home`.
- `AtmosphereCanvas` sun origin `(0.12W, 0.24H)` and moon origin `(0.42W, 0.125H)` are aligned to the supplied
  background art; if you swap the art, update both the CSS/JS constants (`AtmosphereCanvas.tsx`) and glance at
  `design/reference/brief.md`.
- `THREE.Clock` deprecation + SwiftShader "GPU stall due to ReadPixels" warnings in the QA console come from
  Three.js/R3F and headless Chrome software WebGL; they are not app errors.
- Windows dev environment used for the original build: redirect npm cache/temp to a roomy drive when C: is tight
  (`npm_config_cache`, `TEMP`, `TMP`), and prefer `npx.cmd` over `npx.ps1`. Git and GitHub CLI were later installed
  to `D:\tools` (see Commands above); the repo is initialised and pushed to GitHub.
