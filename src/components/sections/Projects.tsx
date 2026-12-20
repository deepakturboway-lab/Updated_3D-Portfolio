"use client";

import { useEffect, useRef, useState } from "react";
import { projects } from "@/content/site";
import { BRAND_ICONS } from "@/content/icon-paths";
import { lenisRef } from "@/lib/lenis";
import BrandIcon from "@/components/ui/BrandIcon";
import Tilt from "@/components/ui/Tilt";
import ProjectArt from "./ProjectArt";

function ArrowUpRight() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 17 17 7M8.5 7H17v8.5" />
    </svg>
  );
}

export default function Projects() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const selected = projects.find((project) => project.id === selectedId) ?? null;

  // Open/close the native <dialog> (built-in focus trap + Esc) and pause Lenis underneath.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selected) {
      if (!dialog.open) dialog.showModal();
      lenisRef.current?.stop();
      document.documentElement.style.overflow = "hidden";
      return () => {
        lenisRef.current?.start();
        document.documentElement.style.overflow = "";
      };
    }
    if (dialog.open) dialog.close();
  }, [selected]);

  const close = () => {
    dialogRef.current?.close();
    setSelectedId(null);
  };

  return (
    <section id="work" className="section" aria-labelledby="work-title">
      <div className="section-panel glass-veil">
        <header className="section-head" data-reveal>
          <div className="section-head__copy">
            <span className="eyebrow">
              <span className="eyebrow__num">03</span> Selected work
            </span>
            <h2 id="work-title" className="section-title">
              Things I&apos;ve shipped <em>&amp; studied.</em>
            </h2>
          </div>
          <p className="section-lead section-head__aside">
            Four projects that map how I think: applied AI with a readable interface, data with a pulse, brands
            with a system, and the web with a little weather in it.
          </p>
        </header>

        <div className="projects__list">
          {projects.map((project, index) => (
            <article
              key={project.id}
              className={`project-card ${index % 2 === 1 ? "project-card--flip" : ""}`}
              data-reveal
              data-reveal-delay="0.04"
            >
              <Tilt max={2.2}>
                <div className="project-card__inner">
                  <div className="project-card__art">
                    <ProjectArt variant={project.art} />
                  </div>

                  <div className="project-card__body">
                    <div className="project-card__meta">
                      <span className="project-index">{project.index}</span>
                      <span className="project-tag">{project.category}</span>
                      <span className="project-tag project-tag--year">{project.year}</span>
                    </div>

                    <h3 className="project-card__title">{project.title}</h3>
                    <p className="project-card__tagline">{project.tagline}</p>
                    <p className="project-card__blurb">{project.blurb}</p>

                    <div className="project-card__foot">
                      <div
                        className="project-stack"
                        aria-label={`Built with ${project.stack.map((id) => BRAND_ICONS[id]?.title ?? id).join(", ")}`}
                      >
                        {project.stack.map((id) => (
                          <span key={id} className="project-stack__icon" title={BRAND_ICONS[id]?.title ?? id} aria-hidden="true">
                            <BrandIcon id={id} />
                          </span>
                        ))}
                      </div>

                      <button
                        type="button"
                        className="project-open"
                        onClick={() => setSelectedId(project.id)}
                        aria-haspopup="dialog"
                      >
                        Open case study
                        <ArrowUpRight />
                      </button>
                    </div>
                  </div>
                </div>
              </Tilt>
            </article>
          ))}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className="project-dialog"
        aria-labelledby="project-dialog-title"
        onClose={() => {
          lenisRef.current?.start();
          document.documentElement.style.overflow = "";
          setSelectedId(null);
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) close();
        }}
      >
        {selected && (
          <>
            <button type="button" className="dialog__close" onClick={close} aria-label="Close case study">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
            <div className="dialog__scroll">
              <div className="dialog__top">
                <span className="project-index">{selected.index}</span>
                <span className="project-tag">{selected.category}</span>
                <span className="project-tag project-tag--year">{selected.year}</span>
              </div>
              <h3 id="project-dialog-title" className="dialog__title">
                {selected.title}
              </h3>
              <p className="dialog__tagline">{selected.tagline}</p>

              <dl className="dialog__meta">
                <div>
                  <dt>Role</dt>
                  <dd>{selected.role}</dd>
                </div>
                <div>
                  <dt>Timeline</dt>
                  <dd>{selected.timeline}</dd>
                </div>
                <div>
                  <dt>Year</dt>
                  <dd>{selected.year}</dd>
                </div>
              </dl>

              <p className="dialog__body">{selected.description}</p>

              <h4 className="dialog__subhead">How it was built</h4>
              <ul className="dialog__approach">
                {selected.approach.map((line) => (
                  <li key={line.slice(0, 24)}>{line}</li>
                ))}
              </ul>

              <div className="dialog__footer">
                <div className="dialog__stack">
                  {selected.stack.map((id) => (
                    <span key={id}>
                      <BrandIcon id={id} />
                      {BRAND_ICONS[id]?.title ?? id}
                    </span>
                  ))}
                </div>
                <p className="dialog__note">Portfolio case study · placeholder project to be swapped with real work.</p>
              </div>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
