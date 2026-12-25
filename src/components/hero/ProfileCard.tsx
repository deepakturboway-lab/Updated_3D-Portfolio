"use client";

import { ASSETS } from "@/content/assets";
import { useTheme } from "@/lib/theme";
import Tilt from "@/components/ui/Tilt";
import SnowOverlay from "./SnowOverlay";

/**
 * Hero glass portrait card.
 * Layer order inside `.portrait-frame` (z-index):
 *   sky 0 → back snow 1 → portrait 2 → fade 3 → front snow 4 →
 *   frost 6 → name plate 8. The eyes in the portrait are left untouched.
 *
 * Two portraits are mounted and CSS swaps them with `[data-theme="dark"]`,
 * so the right photo is visible on first paint:
 *   light → uploaded studio photo (opaque, full-bleed)
 *   dark  → transparent cutout that sits in the moonlit snow scene
 */
export default function ProfileCard() {
  const { theme, mounted } = useTheme();
  const dark = mounted && theme === "dark";

  return (
    <Tilt className="profile-tilt" max={4.5}>
      <article className="profile-card glass-card" aria-label="Portrait of Deepak R">
        <div className="portrait-frame">
          <div className="portrait-sky" aria-hidden="true">
            <span className="portrait-halo" />
            <span className="portrait-lines" />
            <span className="portrait-stars" />
          </div>

          <SnowOverlay active={dark} />

          <img
            className="portrait-img portrait-img--light"
            src={ASSETS.portraitLight.src}
            srcSet={`${ASSETS.portraitLight.small} 432w, ${ASSETS.portraitLight.src} 864w`}
            sizes="(max-width: 1023px) 78vw, 388px"
            width={ASSETS.portraitLight.width}
            height={ASSETS.portraitLight.height}
            alt="Deepak R in a white printed T-shirt against a studio backdrop"
            draggable={false}
            decoding="async"
          />

          <img
            className="portrait-img portrait-img--dark"
            src={ASSETS.portrait.src}
            srcSet={`${ASSETS.portrait.small} 360w, ${ASSETS.portrait.src} 900w`}
            sizes="(max-width: 1023px) 78vw, 388px"
            width={ASSETS.portrait.width}
            height={ASSETS.portrait.height}
            alt="Deepak R, wearing a black sweatshirt, looking at the camera"
            draggable={false}
            decoding="async"
          />

          <div className="portrait-fade" aria-hidden="true" />

          <div className="portrait-frost" aria-hidden="true" />

          <div className="profile-plate">
            <div className="profile-plate__text">
              <strong>Deepak R</strong>
              <span>AI &amp; ML Student · Graphic Designer</span>
            </div>
            <span className="profile-plate__mark" aria-hidden="true">
              DR
            </span>
          </div>
        </div>
        <span className="card-sheen" aria-hidden="true" />
      </article>
    </Tilt>
  );
}
