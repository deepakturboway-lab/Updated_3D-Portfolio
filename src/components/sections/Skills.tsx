"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { BRAND_ICONS } from "@/content/icon-paths";
import { skillGroups, type SkillGroupId } from "@/content/site";
import BrandIcon from "@/components/ui/BrandIcon";

type Filter = "all" | SkillGroupId;

type Tile = { id: string; groupId: SkillGroupId; groupShort: string; groupLabel: string };

const MARQUEE = [
  "AI & ML",
  "Graphic Design",
  "Interface Engineering",
  "3D & WebGL",
  "Brand Systems",
  "Creative Coding",
  "Applied LLMs",
  "Motion Design",
];

function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const;
}

/** Relative luminance → pick dark or white ink that stays legible on the brand tile. */
function inkOn(hex: string) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.5 ? "#0b1220" : "#ffffff";
}

export default function Skills() {
  const [filter, setFilter] = useState<Filter>("all");

  const tiles = useMemo<Tile[]>(() => {
    const list: Tile[] = [];
    const seen = new Set<string>();
    for (const group of skillGroups) {
      for (const id of group.icons) {
        if (seen.has(id) || !BRAND_ICONS[id]) continue;
        seen.add(id);
        list.push({ id, groupId: group.id, groupShort: group.short, groupLabel: group.label });
      }
    }
    return list;
  }, []);

  const visible = useMemo(
    () => (filter === "all" ? tiles : tiles.filter((tile) => tile.groupId === filter)),
    [filter, tiles],
  );

  const tabs: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: "All", count: tiles.length },
    ...skillGroups.map((group) => ({
      id: group.id as Filter,
      label: group.short,
      count: tiles.filter((tile) => tile.groupId === group.id).length,
    })),
  ];

  const activeGroup = filter === "all" ? null : skillGroups.find((group) => group.id === filter);

  return (
    <section id="skills" className="section" aria-labelledby="skills-title">
      <div className="section-panel glass-veil">
        <header className="section-head" data-reveal>
          <div className="section-head__copy">
            <span className="eyebrow">
              <span className="eyebrow__num">02</span> Toolkit
            </span>
            <h2 id="skills-title" className="section-title">
              A cabinet of tools, <em>worn in.</em>
            </h2>
          </div>
          <p className="section-lead section-head__aside">
            Real logos, real workflows. Filter by discipline to see what I reach for when a model needs training, a
            layout needs air, or a scene needs light.
          </p>
        </header>

        <div className="skills__top" data-reveal data-reveal-delay="0.05">
          <div className="filter-tabs" role="group" aria-label="Filter skills by discipline">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`filter-tab ${filter === tab.id ? "is-active" : ""}`}
                aria-pressed={filter === tab.id}
                onClick={() => setFilter(tab.id)}
              >
                {tab.label}
                <span className="filter-tab__count">{String(tab.count).padStart(2, "0")}</span>
              </button>
            ))}
          </div>
          <p className="skills__count" aria-live="polite">
            Showing <strong>{String(visible.length).padStart(2, "0")}</strong>{" "}
            {activeGroup ? `in ${activeGroup.label}` : "across four disciplines"}
          </p>
        </div>

        <ul className="skills-grid" aria-label="Skills">
          {visible.map((tile, index) => {
            const icon = BRAND_ICONS[tile.id];
            const style = {
              "--brand": icon.hex,
              "--brand-ink": inkOn(icon.hex),
              "--td": `${Math.min(index, 12) * 0.028}s`,
            } as CSSProperties;
            return (
              <li key={`${filter}-${tile.id}`} className="skill-tile" style={style} title={tile.groupLabel}>
                <span className="skill-badge" aria-hidden="true">
                  <BrandIcon id={tile.id} />
                </span>
                <span className="skill-tile__text">
                  <span className="skill-tile__name">{icon.title}</span>
                  <span className="skill-tile__group">{tile.groupShort}</span>
                </span>
              </li>
            );
          })}
        </ul>

        <div className="marquee" aria-hidden="true">
          <div className="marquee__track">
            {[0, 1].map((copy) => (
              <div className="marquee__group" key={copy}>
                {MARQUEE.map((word) => (
                  <span className="marquee__item" key={`${copy}-${word}`}>
                    {word}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
