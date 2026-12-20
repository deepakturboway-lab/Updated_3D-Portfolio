# Website Build Prompt — Deepak R "About Me" Page

Copy everything below into your AI website builder (v0, Lovable, Bolt, Claude, etc.) or hand it to a developer as a spec.

---

Build a minimal, mobile-first, single-page personal "About Me" website with two stacked sections that reveal on scroll: a **Hero section** and a **Contact / Social section**.

## HERO SECTION (top of page, full viewport height)

- Background: white / off-white (`#FAFAFA`)
- **Eyebrow label** above the name: `AI ENGINEER` — uppercase, small letter-spacing, medium weight, dark gray
- **Name headline**: `DEEPAK R` — large, bold, tight line-height, black. Use the font pairing **Athelas + Moara** for this hero typography: Athelas as the refined serif base, Moara as the bold display face for impact. (If these aren't available as web fonts, fall back to a similar elegant pairing such as `Fraunces` for display + `Georgia`/`Athelas` for supporting text.) Desktop ~64–80px, mobile ~40–48px.
- **Profile photo**, centered directly below the name: a die-cut style portrait with the **background fully removed** (transparent PNG) — no box, no shadow, no visible background — floating directly on the page like a sticker. Height ~350–450px.
- **Second bold label** below the photo, same blocky style as the name: `GRAPHIC DESIGNER`
- Below that, smaller gray subtext: `AI & ML` (field/department)
- A subtle scroll-down cue (small chevron/dot) at the bottom of the hero hinting there's more content below

## CONTACT / SOCIAL SECTION (revealed on scroll)

- White background, generous vertical padding
- A stacked list of **5 rows**, each separated by a thin 1px light-gray divider line:

  1. **LINKEDIN**
  2. **INSTAGRAM**
  3. **EMAIL**
  4. **PHONE**
  5. **X**

- Each row: bold uppercase label on the left, small diagonal arrow icon (↗) on the right
- Tapping/clicking the row or arrow opens the link in a new tab:

| Label | Destination |
|---|---|
| LinkedIn | https://www.linkedin.com/in/deepak-r-1873a8338 |
| Instagram | https://www.instagram.com/deepakkkk_r |
| Email | mailto:deepakr.in3@gmail.com |
| Phone | tel:+918754257904 (display as `8754257904`) |
| X | https://x.com/Deepakkk_R |

- Hover/tap state: arrow nudges toward top-right, row background tints very light gray

## GENERAL STYLE

- Monochrome palette (black / white / gray) with one optional small accent color (e.g. muted blue `#2947FF`) used only on the arrow icons or a hover underline
- Clean, generous whitespace — minimal "digital ID card" feel, matching the reference screenshots
- No navbar, no footer — just the two sections, smooth-scrollable
- Fully responsive: primary target is a tall mobile screen, gracefully constrains/centers on desktop

## ASSET NEEDED

- A photo of Deepak R with the background removed (transparent PNG), same treatment as the reference image
