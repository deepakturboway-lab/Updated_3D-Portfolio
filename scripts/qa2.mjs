// Interaction + responsive QA pass (filters, dialog, theme persistence, mobile menu, reduced motion).
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const BASE = process.argv[2] ?? "http://localhost:3100";
const OUT = process.argv[3] ?? "D:/tmp/shots2";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--ignore-gpu-blocklist", "--enable-webgl", "--use-gl=angle", "--use-angle=swiftshader"],
});

const logs = [];
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) });

async function context(viewport, opts = {}) {
  const ctx = await browser.newContext({
    viewport,
    colorScheme: opts.colorScheme ?? "light",
    isMobile: !!opts.mobile,
    hasTouch: !!opts.touch,
    deviceScaleFactor: opts.dsf ?? 1,
    reducedMotion: opts.reducedMotion ?? "no-preference",
  });
  await ctx.addInitScript(() => {
    try { sessionStorage.setItem("dr-intro-seen", "1"); } catch {}
  });
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error") logs.push(`[console] ${m.text()}`); });
  page.on("pageerror", (e) => logs.push(`[pageerror] ${e.message}`));
  return { ctx, page };
}

// ---------- Desktop interactions ----------
{
  const { ctx, page } = await context({ width: 1440, height: 900 });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(2200);

  // Skills filter
  await page.evaluate(() => {
    const el = document.getElementById("skills");
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 70, behavior: "instant" });
  });
  await page.waitForTimeout(1200);
  await page.getByRole("button", { name: /Design/ }).click();
  await page.waitForTimeout(700);
  const design = await page.evaluate(() => ({
    tiles: document.querySelectorAll(".skill-tile").length,
    active: document.querySelector(".filter-tab.is-active")?.textContent,
    pressed: document.querySelector(".filter-tab[aria-pressed='true']")?.textContent,
  }));
  console.log("SKILLS_FILTER", JSON.stringify(design));
  await shot(page, "desktop-skills-design.png");
  await page.getByRole("button", { name: /^All/ }).click();
  await page.waitForTimeout(400);

  // Dialog centering + close
  await page.evaluate(() => {
    const el = document.getElementById("work");
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 70, behavior: "instant" });
  });
  await page.waitForTimeout(1200);
  await page.click(".project-open");
  await page.waitForTimeout(700);
  const rect = await page.evaluate(() => {
    const d = document.querySelector("dialog.project-dialog");
    if (!d) return null;
    const r = d.getBoundingClientRect();
    return { open: d.open, left: Math.round(r.left), top: Math.round(r.top), right: Math.round(r.right), bottom: Math.round(r.bottom), vw: innerWidth, vh: innerHeight };
  });
  console.log("DIALOG_RECT", JSON.stringify(rect));
  await shot(page, "desktop-dialog.png");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);
  const closed = await page.evaluate(() => ({
    open: document.querySelector("dialog.project-dialog")?.open ?? false,
    overflow: document.documentElement.style.overflow,
  }));
  console.log("DIALOG_CLOSED", JSON.stringify(closed));

  // Theme persistence across reload
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(400);
  await page.click(".theme-toggle");
  await page.waitForTimeout(1500);
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(2200);
  const persisted = await page.evaluate(() => ({
    theme: document.documentElement.dataset.theme,
    stored: localStorage.getItem("dr-theme"),
    bg: getComputedStyle(document.body).backgroundColor,
    snow: [...document.querySelectorAll(".snow-canvas")].map((c) => `${c.width}x${c.height}`),
  }));
  console.log("THEME_PERSIST", JSON.stringify(persisted));
  await shot(page, "desktop-dark-reload.png");
  await ctx.close();
}

// ---------- Tablet ----------
{
  const { ctx, page } = await context({ width: 1024, height: 768 });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(2200);
  const wide = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  console.log("TABLET_WIDTH", JSON.stringify(wide));
  await shot(page, "tablet-hero.png");
  await ctx.close();
}

// ---------- Mobile menu navigation ----------
{
  const { ctx, page } = await context({ width: 390, height: 844 }, { mobile: true, touch: true, dsf: 2 });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(2000);
  await page.click(".menu-btn");
  await page.waitForTimeout(700);
  const menu = await page.evaluate(() => {
    const el = document.querySelector(".mobile-menu");
    if (!el) return null;
    const s = getComputedStyle(el);
    return { bg: s.backgroundImage.slice(0, 70), w: Math.round(el.getBoundingClientRect().width), links: document.querySelectorAll(".mobile-link").length };
  });
  console.log("MOBILE_MENU", JSON.stringify(menu));
  await shot(page, "mobile-menu-open.png");
  await page.getByRole("link", { name: /About/ }).first().click();
  await page.waitForTimeout(1800);
  const nav = await page.evaluate(() => ({
    y: Math.round(window.scrollY),
    menuOpen: !!document.querySelector(".mobile-menu"),
    active: document.querySelector(".nav-link.is-active")?.textContent ?? document.querySelector(".mobile-link.is-active")?.textContent,
  }));
  console.log("MOBILE_NAV", JSON.stringify(nav));
  await shot(page, "mobile-about.png");

  // Mobile dark hero with snow
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(600);
  await page.click(".theme-toggle");
  await page.waitForTimeout(2200);
  const snow = await page.evaluate(() => [...document.querySelectorAll(".snow-canvas")].map((c) => `${c.width}x${c.height}`));
  console.log("MOBILE_DARK_SNOW", JSON.stringify(snow));
  await shot(page, "mobile-dark-hero.png");
  await ctx.close();
}

// ---------- Reduced motion full page ----------
{
  const { ctx, page } = await context({ width: 1440, height: 900 }, { reducedMotion: "reduce" });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    const el = document.getElementById("about");
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 70, behavior: "instant" });
  });
  await page.waitForTimeout(900);
  const reduced = await page.evaluate(() => {
    const head = document.querySelector("#about [data-reveal]");
    return {
      jsMotion: document.documentElement.classList.contains("js-motion"),
      headOpacity: head ? getComputedStyle(head).opacity : null,
      intro: !!document.querySelector(".intro"),
    };
  });
  console.log("REDUCED_SECTION", JSON.stringify(reduced));
  await shot(page, "desktop-reduced-about.png");
  await ctx.close();
}

console.log("ERRORS", logs.length ? "\n" + [...new Set(logs)].join("\n") : "none");
await browser.close();
