import { certifications, education, experience } from "@/content/site";
import { BRAND_ICONS } from "@/content/icon-paths";
import BrandIcon from "@/components/ui/BrandIcon";

export default function Journey() {
  return (
    <section id="journey" className="section" aria-labelledby="journey-title">
      <div className="section-panel glass-veil">
        <header className="section-head" data-reveal>
          <div className="section-head__copy">
            <span className="eyebrow">
              <span className="eyebrow__num">04</span> Journey
            </span>
            <h2 id="journey-title" className="section-title">
              Learning in public, <em>building on the side.</em>
            </h2>
          </div>
          <p className="section-lead section-head__aside">
            A degree in AI &amp; ML, a freelance design practice and a habit of shipping small projects — three
            tracks running in parallel.
          </p>
        </header>

        <div className="journey__grid">
          <div className="timeline">
            {experience.map((item, index) => (
              <article
                className="timeline__item"
                key={item.role}
                data-reveal
                data-reveal-delay={index === 0 ? "0.02" : "0.1"}
              >
                <span className="timeline__period">{item.period}</span>
                <h3 className="timeline__role">{item.role}</h3>
                <p className="timeline__org">{item.org}</p>
                <ul className="timeline__points">
                  {item.points.map((point) => (
                    <li key={point.slice(0, 24)}>{point}</li>
                  ))}
                </ul>
                <div className="mini-stack" aria-label="Tools used">
                  {item.stack.map((id) => (
                    <span className="mini-stack__icon" key={id} title={BRAND_ICONS[id]?.title ?? id} aria-hidden="true">
                      <BrandIcon id={id} />
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <div className="journey__side">
            <article className="edu-card glass-lite" data-reveal data-reveal-delay="0.08">
              <span className="edu-card__eyebrow">
                <i className="status-dot" aria-hidden="true" />
                Education · {education.period}
              </span>
              <h3 className="edu-card__degree">{education.degree}</h3>
              <p className="edu-card__school">{education.school}</p>
              <ul className="edu-card__list" aria-label="Key coursework">
                {education.coursework.map((course) => (
                  <li key={course}>{course}</li>
                ))}
              </ul>
            </article>

            <article className="cert-card glass-lite" data-reveal data-reveal-delay="0.14">
              <h3 className="cert-card__title">
                Currently learning <span>{String(certifications.length).padStart(2, "0")} tracks</span>
              </h3>
              <ul>
                {certifications.map((cert) => (
                  <li className="cert-row" key={cert.name}>
                    <span>
                      <span className="cert-row__name">{cert.name}</span>
                      <span className="cert-row__issuer">{cert.issuer}</span>
                    </span>
                    <span className={`cert-row__status ${cert.status.toLowerCase().includes("progress") || cert.status.toLowerCase().includes("building") ? "is-active" : ""}`}>
                      {cert.status}
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
