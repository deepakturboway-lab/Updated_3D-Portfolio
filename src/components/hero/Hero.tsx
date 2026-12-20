import type { CSSProperties } from "react";
import { site, socialLinks } from "@/content/site";
import ProfileCard from "./ProfileCard";
import IconConstellationMount from "./IconConstellationMount";
import Magnetic from "@/components/ui/Magnetic";
import SocialIcon from "@/components/ui/SocialIcon";

const delay = (value: string) => ({ "--d": value }) as CSSProperties;

function ArrowRight() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h13M12.5 6l6 6-6 6" />
    </svg>
  );
}

export default function Hero() {
  return (
    <section id="home" className="hero" aria-labelledby="hero-title">
      <div className="hero__grid">
        <div className="hero__copy" data-hero-copy>
          <div className="hero__eyebrow hero-anim" style={delay("0.05s")}>
            <span className="eyebrow-chip">
              <i className="status-dot" aria-hidden="true" />
              {site.eyebrow}
            </span>
          </div>

          <h1 id="hero-title" className="hero__title hero-anim" style={delay("0.12s")}>
            DEEPAK <em>R</em>
          </h1>

          <p className="hero__roles hero-anim" style={delay("0.2s")}>
            <span>AI Engineer</span>
            <i aria-hidden="true">✳</i>
            <span>Graphic Designer</span>
            <i aria-hidden="true">✳</i>
            <span>AI &amp; ML</span>
          </p>

          <p className="hero__lead hero-anim" style={delay("0.28s")}>
            {site.intro}
          </p>

          <div className="hero__actions hero-anim" style={delay("0.36s")}>
            <Magnetic>
              <a className="btn btn--primary sheen" href="#work" data-cursor="hover">
                <span>Explore selected work</span>
                <ArrowRight />
              </a>
            </Magnetic>
            <Magnetic strength={0.2}>
              <a className="btn btn--ghost sheen" href="#contact" data-cursor="hover">
                <span>Get in touch</span>
              </a>
            </Magnetic>
          </div>

          <div className="hero__meta hero-anim" style={delay("0.44s")}>
            <div className="hero__socials">
              {socialLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  className="social-chip sheen"
                  aria-label={link.label}
                  {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  <SocialIcon id={link.id} />
                </a>
              ))}
            </div>
            <span className="hero__avail">
              <i className="status-dot" aria-hidden="true" />
              {site.availability}
            </span>
          </div>
        </div>

        <div className="hero__visual hero-anim hero-anim--card" style={delay("0.18s")}>
          <div className="hero-parallax" data-hero-visual>
            <div className="profile-wrap">
              <div className="profile-glow" aria-hidden="true" />
              <ProfileCard />
              <p className="profile-caption">
                <span className="profile-caption__sun" aria-hidden="true">
                  ☀
                </span>
                Sunlit by day
                <i aria-hidden="true" />
                Snowfall by night
                <span className="profile-caption__moon" aria-hidden="true">
                  ☾
                </span>
              </p>
            </div>
            <IconConstellationMount />
          </div>
        </div>
      </div>

      <a className="hero__scroll hero-anim" style={delay("0.7s")} href="#about" aria-label="Scroll to the about section">
        <span className="hero__scroll-line" aria-hidden="true" />
        <span>Scroll to explore</span>
      </a>
    </section>
  );
}
