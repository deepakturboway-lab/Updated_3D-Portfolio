"use client";

import { useEffect, useRef, useState } from "react";
import { site, socialLinks } from "@/content/site";
import Magnetic from "@/components/ui/Magnetic";
import SocialIcon, { MailIcon } from "@/components/ui/SocialIcon";

function ArrowUpRight() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 17 17 7M8.5 7H17v8.5" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="9" width="11" height="11" rx="2.5" />
      <path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.contact.email);
      setCopied(true);
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard blocked → fall back to opening the mail client
      window.location.href = site.contact.emailHref;
    }
  };

  return (
    <section id="contact" className="section" aria-labelledby="contact-title">
      <div className="section-panel glass-veil">
        <div className="contact__grid">
          <div className="contact__left" data-reveal>
            <span className="eyebrow">
              <span className="eyebrow__num">05</span> Contact
            </span>
            <h2 id="contact-title" className="section-title contact__title">
              Have an idea? Let&apos;s make it <em>real.</em>
            </h2>
            <p className="contact__note">{site.contact.note}</p>

            <div className="contact__cta">
              <Magnetic>
                <a className="btn btn--primary sheen" href={site.contact.emailHref} data-cursor="hover">
                  <MailIcon />
                  <span>Say hello</span>
                </a>
              </Magnetic>
              <button
                type="button"
                className={`copy-btn ${copied ? "is-copied" : ""}`}
                onClick={copyEmail}
                aria-label={copied ? "Email address copied" : `Copy email address ${site.contact.email}`}
              >
                {copied ? <CheckIcon /> : <CopyIcon />}
                <span>{copied ? "Copied to clipboard" : site.contact.email}</span>
              </button>
            </div>

            <div className="contact__socials">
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

            <p className="contact__signoff">
              <i aria-hidden="true">DR</i>
              {site.availability} · {site.location}
            </p>
          </div>

          <div className="contact__rows" data-reveal data-reveal-delay="0.08">
            {site.contact.rows.map((row) => (
              <a
                key={row.id}
                href={row.href}
                className="contact-row sheen"
                aria-label={`${row.label}: ${row.value}`}
                {...(row.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                <span className="contact-row__icon" aria-hidden="true">
                  <SocialIcon id={row.id} />
                </span>
                <span className="contact-row__label">{row.label}</span>
                <span className="contact-row__value">{row.value}</span>
                <span className="contact-row__arrow" aria-hidden="true">
                  <ArrowUpRight />
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
