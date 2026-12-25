"use client";

import { useEffect, useRef, useState } from "react";
import { site, socialLinks } from "@/content/site";
import { ASSETS } from "@/content/assets";
import ThemeToggle from "@/components/ui/ThemeToggle";
import SocialIcon from "@/components/ui/SocialIcon";

/**
 * Fixed glass pill navigation.
 * - Active section tracking + gradient scroll-progress bar (DOM writes only)
 * - Portrait shrinks into this fixed top-right glass chip once the hero leaves
 * - Mobile: collapsible glass sheet menu
 */
export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ticking = false;
    const ids = site.nav.map((item) => item.id);

    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      if (progressRef.current) {
        const p = Math.min(1, Math.max(0, y / max));
        progressRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      const hero = document.getElementById("home");
      const heroH = hero ? hero.offsetHeight : window.innerHeight;
      const probe = y + window.innerHeight * 0.38;
      let current = "";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + y;
        if (top <= probe) current = id;
      }
      if (y + window.innerHeight >= doc.scrollHeight - 4) current = ids[ids.length - 1];

      setScrolled((prev) => (prev === y > 24 ? prev : y > 24));
      setPastHero((prev) => (prev === y > heroH - 150 ? prev : y > heroH - 150));
      setActive((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 920) setOpen(false);
      onScroll();
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div className="nav-wrap">
      <div ref={progressRef} className="scroll-progress" aria-hidden="true" />
      <header className={`nav-shell ${scrolled ? "is-scrolled" : ""} ${open ? "is-open" : ""}`}>
        <a href="#home" className="brand" aria-label="Deepak R — back to top">
          <span className="brand__mark" aria-hidden="true">
            DR
          </span>
          <span className="brand__text">
            <span className="brand__name">DEEPAK R</span>
            <span className="brand__sub">AI &amp; ML · Design</span>
          </span>
        </a>

        <nav className="nav-links" aria-label="Primary">
          {site.nav.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`nav-link ${active === item.id ? "is-active" : ""}`}
              aria-current={active === item.id ? "true" : undefined}
            >
              <span className="nav-link__index">{item.index}</span>
              <span>{item.label}</span>
              <span className="nav-link__line" aria-hidden="true" />
            </a>
          ))}
        </nav>

        <div className="nav-right">
          <a
            href="#home"
            className={`avatar-chip ${pastHero ? "is-visible" : ""}`}
            aria-label="Deepak R — back to top"
            aria-hidden={!pastHero}
            tabIndex={pastHero ? 0 : -1}
          >
            <span className="avatar-chip__img">
              <img
                className="avatar-img avatar-img--light"
                src={ASSETS.portraitLight.small}
                alt=""
                width={64}
                height={64}
                draggable={false}
              />
              <img
                className="avatar-img avatar-img--dark"
                src={ASSETS.portrait.small}
                alt=""
                width={64}
                height={64}
                draggable={false}
              />
            </span>
            <span className="avatar-chip__text">
              <span className="avatar-chip__name">Deepak R</span>
              <span className="avatar-chip__role">
                <i className="status-dot" aria-hidden="true" />
                AI &amp; ML Student
              </span>
            </span>
          </a>

          <ThemeToggle />

          <button
            type="button"
            className={`menu-btn ${open ? "is-open" : ""}`}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>

        {open && (
          <div id="mobile-menu" className="mobile-menu">
            <nav className="mobile-menu__links" aria-label="Mobile">
              {site.nav.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`mobile-link ${active === item.id ? "is-active" : ""}`}
                  onClick={() => setOpen(false)}
                >
                  <span>{item.index}</span>
                  {item.label}
                  <i aria-hidden="true">↗</i>
                </a>
              ))}
            </nav>
            <div className="mobile-menu__foot">
              {socialLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.href}
                  className="social-chip"
                  aria-label={link.label}
                  {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  onClick={() => setOpen(false)}
                >
                  <SocialIcon id={link.id} />
                </a>
              ))}
              <a className="mobile-menu__mail" href={site.contact.emailHref} onClick={() => setOpen(false)}>
                {site.contact.email}
              </a>
            </div>
          </div>
        )}
      </header>
    </div>
  );
}
