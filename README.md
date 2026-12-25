# Glass Horizon — Deepak R · 3D Portfolio

A premium, dual-reality portfolio for **Deepak R** (AI & ML student · Graphic Designer · AI Engineer).
The whole site lives on one anime coastline seen through frosted glass:

- **Daylight** — sunlit bay: warm god-rays from the upper-left, sun bloom, lens-flare ghosts, drifting dust motes, and the uploaded studio photo in the hero portrait card.
- **Moonlit snow** — the same bay at night: moon halo, twinkling stars, the cutout portrait, three-layer snowfall, and a card-scale snow system that lands, slides and melts on the *real* portrait silhouette. The portrait's eyes are left completely natural — no light overlays or snow glints sit on them.

Built with Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 (theme layer) + hand-written semantic CSS · Three.js / React Three Fiber / Drei · GSAP ScrollTrigger · Lenis.

---

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build (needs network for next/font/google on a cold cache)
npm run start        # serve the production build
```

Optional environment variables:

| Variable | Purpose | Default |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin used for Open Graph / metadata URLs | `https://deepak-portfolio-navy.vercel.app` |

> **Offline font note:** `src/app/layout.tsx` uses `next/font/google` (Fraunces + Manrope). The first build downloads and self-hosts them; if Google Fonts is unreachable, remove the `axes` option / swap to local fonts or `next/font/local` before deploying on an air-gapped machine.

### Regenerating assets

Everything in `public/images` is produced by scripts from `design/reference/*` (not shipped in the build):

```bash
node scripts/prepare-assets.mjs   # responsive AVIF/WebP backgrounds + trimmed portrait + collision mask + src/content/assets.ts
node scripts/export-icons.mjs     # builds src/content/icon-paths.ts from simple-icons (+ hand-tuned legacy SVGs)
node scripts/make-og.mjs          # builds public/og.jpg (1200×630)
```

### QA scripts

`scripts/qa.mjs` and `scripts/qa2.mjs` drive the locally installed Chrome through `playwright-core`
(no browser download needed). Start a production server on another port first, then:

```bash
npm run build
npm run start -- -p 3100
node scripts/qa.mjs  http://localhost:3100 D:/tmp/shots
node scripts/qa2.mjs http://localhost:3100 D:/tmp/shots2
```

`qa.mjs` captures light/dark/mobile/reduced-motion screenshots and reports console errors; `qa2.mjs`
exercises the skills filter, project dialog, theme persistence, tablet width, mobile menu navigation and
reduced-motion sections. Override the browser path with `CHROME_PATH` if Chrome is installed elsewhere.

### Deploying to Vercel

Live production site: **https://deepak-portfolio-navy.vercel.app** (Vercel project `deepak-portfolio`, team
`deepak9`). The project is linked locally via `.vercel/project.json`, and `NEXT_PUBLIC_SITE_URL` is set in Vercel
(Production + Preview).

Source code: **https://github.com/deepakturboway-lab/Updated_3D-Portfolio** (public, branch `main`). Git +
GitHub CLI live outside the project on `D:\tools` (`D:\tools\MinGit\cmd\git.exe`, `D:\tools\gh\bin\gh.exe`, both
added to the user PATH; `gh` is logged in as `deepakturboway-lab`). Push changes with:

```powershell
cd D:\deepak-portfolio
git add -A; git commit -m "describe your change"; git push
```

Deploys from this machine use the Vercel CLI installed outside the project at `D:\vercel-cli`:

```powershell
# from D:\deepak-portfolio (already linked + logged in as deepakturboway-3479)
D:\vercel-cli\node_modules\.bin\vercel.cmd deploy --prod --yes
```

- Preview deploy: drop `--prod`. Temporary unclaimed deploy without login: `vercel deploy --temporary`.
- After changing the production domain, update the `NEXT_PUBLIC_SITE_URL` env var (`vercel env add
  NEXT_PUBLIC_SITE_URL production --force`) and the `metadataBase` fallback in `src/app/layout.tsx`, then redeploy.
- If Git is installed later, pushing the repo to GitHub and importing it in Vercel is the easiest long-term setup.

---

## What's inside

```
src/
├─ app/
│  ├─ layout.tsx          fonts, metadata/OG, JSON-LD, no-FOUC theme + js-motion script, preloads
│  ├─ page.tsx            section composition
│  ├─ globals.css         Tailwind + style entry
│  └─ icon.svg            DR favicon
├─ components/
│  ├─ hero/               Hero, ProfileCard, SnowOverlay, IconConstellation, IconConstellationMount
│  ├─ layout/             Nav, Footer, LocalTime, BackToTop, ScrollFX, Cursor, Intro, Overlays
│  ├─ scene/              Backdrop (responsive AVIF/WebP layers), AtmosphereCanvas (rays / snow)
│  ├─ sections/           About, Skills, ProjectArt, Projects, Journey, Contact
│  └─ ui/                 BrandIcon, SocialIcon, ThemeToggle, Tilt, Magnetic, CountUp
├─ content/
│  ├─ site.ts             ALL editable copy + data (profile, skills, projects, journey, contact)
│  ├─ icon-paths.ts       generated official brand glyphs (Simple Icons, CC0)
│  └─ assets.ts           generated asset manifest (hashed-free paths, LQIP, dimensions)
├─ lib/
│  ├─ theme.tsx           ThemeProvider, View Transitions circular reveal, localStorage `dr-theme`
│  ├─ lenis.ts            smooth-scroll singleton + scrollToSection()
│  └─ pointer.ts          shared pointer state, small math + media helpers
└─ styles/
   ├─ base.css            tokens (light/dark), reset, glass tiers, buttons, sheen, reveal primitives
   ├─ layout.css          backdrop, atmosphere canvas, nav, avatar chip, mobile menu, intro, footer
   ├─ hero.css            hero grid, portrait card, portrait layers, snow canvases, icon stage
   └─ sections.css        section panels + about / skills / work / journey / contact + dialog + art scenes
```

`design/reference/` holds the original source art (light/dark backgrounds, cutout portrait, light-mode studio photo
`portrait-light.jpg`, icon sheet, brief); `public/` contains only optimized derivatives.

### The hero portrait card (layer stack)

The card is edge-to-edge: `.profile-card` has `padding: 0` and `.portrait-frame` inherits its 34 px radius, so
the portrait fills the whole glass card with no inner frame/border around it (the old 11 px frosted frame was
removed). Inside `.portrait-frame` the layers are ordered by z-index:

| z | Layer | Notes |
| --- | --- | --- |
| 0 | `.portrait-sky` | halo ring, stylised cloud lines, stars (behind the light photo, visible in dark mode) |
| 1 | `.snow-canvas--back` | snow behind the cutout (z < 0.58) |
| 2 | `.portrait-img` | `.portrait-img--light` (uploaded studio photo) in light mode / `.portrait-img--dark` (trimmed cutout, **never transformed**) in dark mode |
| 3 | `.portrait-fade` | bottom fade into the name plate |
| 4 | `.snow-canvas--front` | snow in front of the cutout |
| 5 | — | intentionally unused: the portrait's eyes get **no** glint/sparkle overlay |
| 6 | `.portrait-frost` | dark-mode frost tint |
| 8 | `.profile-plate` | glass name plate (the top-left "Portrait · 2026" tag was removed) |

- **Theme-aware portrait:** both portraits stay mounted and are swapped with CSS `[data-theme="dark"]` so the right
  photo shows on first paint (no hydration flash). Light mode shows the uploaded studio photo
  (`design/reference/portrait-light.jpg` → `portrait-light-864.webp` / `portrait-light-432.webp`) full-bleed with
  `object-fit: cover` across the taller 900:1367 frame (the 3:4 photo crops ≈ 7 % off each side, subject centred).
  Dark mode keeps the transparent cutout (`portrait-900.webp` / `portrait-360.webp`) sitting in the moonlit snow
  scene. The nav `.avatar-chip` swaps the same way (light = photo zoomed on the face, dark = cutout). Both portrait
  files are preloaded in `layout.tsx` so toggling is instant.
- **Eye guard:** the portrait image is shown as-is with normal eyes (dark cutout). `SnowOverlay` only uses the eye centres
  (`EYES` in `SnowOverlay.tsx`: viewer-left ≈ `(41.9%, 18.65%)`, viewer-right ≈ `(53.5%, 18.65%)`) to keep
  flakes from settling on the eyes (≈ 0.08 frame-width radius); no eye brightening/sparkle is drawn and there are
  no `.eye-glint` elements or CSS rules anymore.
- **Collision mask:** `public/images/portrait-mask.json` (`cols: 48, rows: 64`, `"1"` = opaque pixel) is generated
  by `scripts/prepare-assets.mjs` from the trimmed portrait's alpha channel and fetched once (module-cached).
- **Snow behaviour:** flakes spawn above the card, fall on a layered sine wind, are pushed by the pointer,
  collide against the mask, settle as small caps (1.2–2.8 s), slide off symmetry breaks, melt, and respawn.
  The canvas pauses when the tab is hidden or the card is off-screen.
- **Card switch:** after scrolling past the hero, the same portrait shrinks into the fixed `.avatar-chip`
  in the top-right of the nav pill (theme-aware: studio photo in light, snow cutout in dark).

### Motion & rendering architecture

- **`AtmosphereCanvas`** — one fixed 2D canvas behind the content (`z-index: 1`).
  - Daylight: pre-rendered blurred god-ray layer from `(12%, 24%)` re-drawn each frame with a whisper of rotation, sun bloom sprites, lens-flare ghosts/rings marching along the sun→centre axis (nudged by the pointer), warm dust motes that drift and dodge the cursor.
  - Night: moon halo at `(42%, 12.5%)`, twinkling stars, and snow in three parallax layers with wind gusts and pointer push.
  - Quality tiers scale counts and DPR cap (0.58 / 0.85 / 1) from cores, device memory and viewport size. Stops its RAF loop when `document.hidden`; draws a single static frame under `prefers-reduced-motion` and redraws only on resize/theme change.
- **`IconConstellation`** — React Three Fiber canvas around the portrait on desktop (`min-width: 1024px`, fine pointer, `hover: hover`, ≥ 4 cores, WebGL available, motion allowed). Six rounded tiles (HTML5, CSS3, JavaScript, React, Git, OpenAI) with clearcoat physical material, procedural `Environment` built from Drei `Lightformer`s (no HDR fetch), per-tile sine drift and pointer parallax. Dynamically imported with `ssr: false`; dispatches synthetic `resize` events at 70 ms and 320 ms to settle first-frame sizing. All other visitors get the CSS `.icon-floaters` tiles (also used on touch/reduced motion/no WebGL).
- **`ScrollFX`** — installs shared pointer tracking, Lenis smooth scroll driven by the GSAP ticker, GSAP ScrollTrigger parallax on the backdrop and hero, one-shot `[data-reveal]` entrances, and smooth in-page anchor scrolling. If setup throws, `js-motion` is removed so all content stays visible.
  - Reveals use `.is-revealed` on completion; hidden state is `html.js-motion [data-reveal]:not(.is-revealed)` — never remove that class invariant without updating both CSS and JS.
- **`Tilt` / `Magnetic`** — pointer-reactive transforms written directly to the DOM (no React re-renders), disabled on coarse pointers and reduced motion.
- **Reduced motion** — the inline head script only adds `js-motion` when motion is allowed; ambient CSS/JS systems check `prefers-reduced-motion`, `Intro` and the custom cursor stay out, R3F is replaced by CSS tiles, the atmosphere renders one static frame, and `ScrollFX` does not start Lenis/ScrollTrigger.
- **No autoplay audio** anywhere.

### Theming

- Inline script in `<head>` reads `localStorage["dr-theme"]` (fallback `prefers-color-scheme`) and writes `data-theme` + `color-scheme` before first paint — no flash.
- `ThemeProvider.toggleTheme(origin)` uses `document.startViewTransition` with a circular `clip-path` reveal from the clicked button (falls back to an instant swap / reduced-motion instant swap).
- The atmosphere canvas watches `data-theme` with a `MutationObserver` and cross-fades sun ↔ snow.

### Content editing

Everything a human needs to change lives in **`src/content/site.ts`**:

- `site` — name, role, intro, about paragraphs, "Right now" cards, stats, availability, location/timezone, contact details.
- `skillGroups` — discipline filter groups; icon ids map to `BRAND_ICONS` in `src/content/icon-paths.ts`.
- `heroIcons` — floating hero tiles (id, tile/logo colours, world position, base rotation, drift speed).
- `projects` — case-study cards + dialog content (`art` picks one of the four CSS scenes: `vision`, `pulse`, `nova`, `tide`).
- `experience`, `education`, `certifications`, `socialLinks`, `seo`.

---

## Placeholder content (swap before publishing)

The site is fully functional, but the following items are **illustrative placeholders** drafted for the build and
should be replaced with Deepak's real details:

1. **Projects** — Aether Vision — AI Automation & Workflow, Pulseboard, Nova Identity and Tidewave are concept case
   studies with illustrative roles, timelines, blurbs and approach bullets. The dialog itself labels them
   "placeholder project to be swapped with real work".
2. **Stats** — `3+ years creating`, `15+ projects shipped`, `12+ AI toolkits explored`, `5 design disciplines`.
3. **About paragraphs, "Right now" cards, availability badge** and the section lead-in lines.
4. **Experience & certifications** — freelance designer / AI-ML project builder timelines and the five "currently
   learning" tracks (including Agent Architecture · Ongoing).
5. **Education** — B.E. AI & ML, 2024–2028 (expected), coursework list.
6. **Skill list & grouping** — the 34 icons shown are real brand glyphs, but which tools belong in each group is a
   first draft.
7. **Contact details, social links** — email, phone and handles are taken from the supplied profile info in the
   brief; double-check they are current. X label/value is intentionally shown as "X / @Deepakkk_R".
8. **Domain** — the site is live at `https://deepak-portfolio-navy.vercel.app` (`deepak-portfolio.vercel.app` was
   already taken). Add a custom domain in Vercel and update `NEXT_PUBLIC_SITE_URL` + the `metadataBase` fallback if
   you want a branded URL.
9. **Portrait images** — the dark-mode cutout comes from the supplied reference art and the light-mode studio photo
   (`design/reference/portrait-light.jpg`) is the image uploaded by Deepak on 25 Dec 2026; the "Portrait · 2026"
   caption tag that used to sit on the card has been removed.

The hero portrait, background paintings, brand icons, typography and all copy that came from the brief are real
inputs; nothing is fetched from third parties at runtime.

---

## Accessibility & performance checklist

- Semantic landmarks (`header/nav/main/section/footer`), one `h1`, ordered `h2`/`h3`s, skip link, labelled icon
  buttons, `aria-expanded` mobile menu, `aria-pressed` filter tabs, native `<dialog>` (focus trap + Esc + backdrop
  click) with `aria-haspopup="dialog"`, decorative layers marked `aria-hidden`.
- Focus-visible styles, 44 px+ touch targets on menu/theme controls, colour-independent active states.
- `prefers-reduced-motion` honoured by CSS, GSAP, Lenis, R3F, intro, cursor, snow overlay and atmosphere canvas.
- Canvas loops stop when the tab is hidden or the element leaves the viewport; device-tier snow/DPR scaling.
- Responsive images: `<picture>` AVIF → WebP with 1280/2560 cuts for backgrounds, 360/900 cuts for the cutout
  portrait and 432/864 cuts for the light-mode studio photo, `preload` of the LCP background + both portraits,
  `fetchPriority="high"`.
- Animations are limited to transform/opacity/filter; heavy blur is confined to small glass surfaces plus the
  outer section panels; inner cards use blur-free `.glass-lite` to avoid nested backdrop filters.
- No cookie banners, no analytics, no third-party scripts, no audio.

## Tech notes & credits

- Brand icons: [Simple Icons](https://simpleicons.org/) (CC0 1.0), with legacy hand-tuned glyphs for OpenAI,
  Photoshop, Illustrator, Canva, VS Code and LinkedIn bundled in `src/content/icon-paths.ts`.
- Fonts: Fraunces & Manrope via Google Fonts (SIL Open Font License), self-hosted by `next/font`.
- Backgrounds & portrait: supplied reference artwork in `design/reference/` — replace or license as appropriate
  before a public commercial launch.
