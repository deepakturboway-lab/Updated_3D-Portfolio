import { site } from "@/content/site";
import CountUp from "@/components/ui/CountUp";

export default function About() {
  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="section-panel glass-veil">
        <header className="section-head" data-reveal>
          <div className="section-head__copy">
            <span className="eyebrow">
              <span className="eyebrow__num">01</span> About
            </span>
            <h2 id="about-title" className="section-title">
              Half engineer, half designer, <em>fully curious.</em>
            </h2>
          </div>
          <p className="section-lead section-head__aside">
            I work where machine learning meets visual craft — building things that are useful first and beautiful
            second, then making sure nobody can tell where one ends and the other begins.
          </p>
        </header>

        <div className="about__grid">
          <div className="about__body" data-reveal data-reveal-delay="0.05">
            {site.about.map((paragraph) => (
              <p key={paragraph.slice(0, 28)}>{paragraph}</p>
            ))}
            <p className="about__sign">
              Deepak R <span>{site.location} · {site.timezone}</span>
            </p>
          </div>

          <div className="about__side">
            <div className="now-card glass-lite" data-reveal data-reveal-delay="0.12">
              <div className="now-card__head">
                <span className="now-card__title">
                  <i className="status-dot" aria-hidden="true" />
                  Right now
                </span>
                <span className="now-card__hint">2026</span>
              </div>
              <dl>
                {site.now.map((item) => (
                  <div className="now-item" key={item.label}>
                    <dt>{item.label}</dt>
                    <dd>{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="stats-grid" data-reveal data-reveal-delay="0.18">
              {site.stats.map((stat) => (
                <CountUp key={stat.label} value={stat.value} suffix={stat.suffix} label={stat.label} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
