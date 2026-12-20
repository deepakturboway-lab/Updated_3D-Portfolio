import { ASSETS } from "@/content/assets";

/**
 * Fixed, full-viewport day / night artwork. Both images stay mounted so the
 * theme crossfade is instant; GSAP scroll parallax moves `[data-bg-inner]`.
 */
export default function Backdrop() {
  return (
    <div className="site-backdrop" aria-hidden="true">
      <div className="bg-layer bg-layer--light" data-bg-inner>
        <picture>
          <source
            type="image/avif"
            srcSet={`${ASSETS.bgLight.avifSmall} 1280w, ${ASSETS.bgLight.avif} 2560w`}
            sizes="100vw"
          />
          <source
            type="image/webp"
            srcSet={`${ASSETS.bgLight.webpSmall} 1280w, ${ASSETS.bgLight.webp} 2560w`}
            sizes="100vw"
          />
          <img
            src={ASSETS.bgLight.webp}
            alt=""
            fetchPriority="high"
            decoding="async"
            draggable={false}
            style={{ backgroundImage: `url(${ASSETS.bgLight.lqip})` }}
          />
        </picture>
      </div>

      <div className="bg-layer bg-layer--dark" data-bg-inner>
        <picture>
          <source
            type="image/avif"
            srcSet={`${ASSETS.bgDark.avifSmall} 1280w, ${ASSETS.bgDark.avif} 2560w`}
            sizes="100vw"
          />
          <source
            type="image/webp"
            srcSet={`${ASSETS.bgDark.webpSmall} 1280w, ${ASSETS.bgDark.webp} 2560w`}
            sizes="100vw"
          />
          <img
            src={ASSETS.bgDark.webp}
            alt=""
            loading="eager"
            fetchPriority="low"
            decoding="async"
            draggable={false}
            style={{ backgroundImage: `url(${ASSETS.bgDark.lqip})` }}
          />
        </picture>
      </div>

      <div className="bg-tint bg-tint--light" />
      <div className="bg-tint bg-tint--dark" />
      <div className="bg-vignette" />
    </div>
  );
}
