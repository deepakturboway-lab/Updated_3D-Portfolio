// Verifies the theme-aware profile picture:
//   light → uploaded studio photo (portrait-light-*.webp), full-bleed
//   dark  → original snow cutout (portrait-*.webp) with the snow canvases active
// Covers first paint, live toggle (both directions), avatar chip and mobile.
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const BASE = process.argv[2] ?? "http://localhost:3100";
const OUT = process.argv[3] ?? "D:/tmp/shots-portrait";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--ignore-gpu-blocklist", "--enable-webgl", "--use-gl=angle", "--use-angle=swiftshader"],
});

const errors = [];
function watch(page) {
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(e.message));
}

const state = (page) =>
  page.evaluate(() => {
    const imgs = [...document.querySelectorAll(".portrait-img")];
    const info = (el) => ({
      cls: el.className,
      src: el.currentSrc.split("/").pop(),
      display: getComputedStyle(el).display,
      fit: getComputedStyle(el).objectFit,
      pos: getComputedStyle(el).objectPosition,
      complete: el.complete,
      rect: (() => {
        const r = el.getBoundingClientRect();
        return [Math.round(r.width), Math.round(r.height)];
      })(),
    });
    const frame = document.querySelector(".portrait-frame").getBoundingClientRect();
    const avatars = [...document.querySelectorAll(".avatar-chip__img img")].map((el) => ({
      cls: el.className,
      src: el.currentSrc.split("/").pop(),
      display: getComputedStyle(el).display,
      complete: el.complete,
    }));
    const snow = [...document.querySelectorAll(".snow-canvas")].map((c) => `${c.width}x${c.height}`);
    return {
      theme: document.documentElement.dataset.theme,
      frame: [Math.round(frame.width), Math.round(frame.height)],
      imgs: imgs.map(info),
      avatars,
      snow,
      sw: document.documentElement.scrollWidth,
      cw: document.documentElement.clientWidth,
    };
  });

/** Click the real toggle button, wait for the theme attribute, then let the morph settle. */
async function toggleAndWait(page, expected) {
  await page.evaluate(() => document.querySelector(".theme-toggle").click());
  await page.waitForFunction((exp) => document.documentElement.dataset.theme === exp, expected, { timeout: 90000 });
  await page.waitForTimeout(1800);
}

// ---------- 1. Desktop: light first paint, toggle to dark and back ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => {
    try {
      sessionStorage.setItem("dr-intro-seen", "1");
    } catch {}
  });
  const page = await ctx.newPage();
  watch(page);
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(2400);

  const clipCard = async (name) => {
    const card = await page.evaluate(() => {
      const r = document.querySelector(".profile-card").getBoundingClientRect();
      return { x: r.x - 24, y: r.y - 24, width: r.width + 48, height: r.height + 48 };
    });
    await page.screenshot({ path: path.join(OUT, name), clip: card });
  };

  console.log("LIGHT_FIRST", JSON.stringify(await state(page)));
  await page.screenshot({ path: path.join(OUT, "desktop-light.png") });
  await clipCard("desktop-light-card.png");

  await toggleAndWait(page, "dark");
  console.log("DARK_TOGGLED", JSON.stringify(await state(page)));
  await page.screenshot({ path: path.join(OUT, "desktop-dark.png") });
  await clipCard("desktop-dark-card.png");

  await toggleAndWait(page, "light");
  console.log("LIGHT_AGAIN", JSON.stringify(await state(page)));
  await clipCard("desktop-light-again-card.png");

  // Avatar chip after the hero (light, then dark)
  await page.evaluate(() => document.getElementById("about")?.scrollIntoView({ behavior: "instant" }));
  await page.waitForTimeout(1100);
  const chip = await page.evaluate(() => {
    const r = document.querySelector(".avatar-chip").getBoundingClientRect();
    return { x: r.x - 6, y: r.y - 6, width: r.width + 12, height: r.height + 12 };
  });
  await page.screenshot({ path: path.join(OUT, "avatar-light.png"), clip: chip });

  await toggleAndWait(page, "dark");
  await page.screenshot({ path: path.join(OUT, "avatar-dark.png"), clip: chip });

  await ctx.close();
}

// ---------- 2. Desktop: stored dark theme from the very first paint ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => {
    try {
      sessionStorage.setItem("dr-intro-seen", "1");
      localStorage.setItem("dr-theme", "dark");
    } catch {}
  });
  const page = await ctx.newPage();
  watch(page);
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(2600);
  console.log("DARK_FIRST", JSON.stringify(await state(page)));
  await page.screenshot({ path: path.join(OUT, "desktop-dark-first.png") });
  await ctx.close();
}

// ---------- 3. Mobile: light / dark ----------
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => {
    try {
      sessionStorage.setItem("dr-intro-seen", "1");
    } catch {}
  });
  const page = await ctx.newPage();
  watch(page);
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(2400);
  await page.evaluate(() => {
    const r = document.querySelector(".profile-card").getBoundingClientRect();
    window.scrollTo({ top: Math.max(0, r.top + window.scrollY - 110), behavior: "instant" });
  });
  await page.waitForTimeout(700);
  console.log("MOBILE_LIGHT", JSON.stringify(await state(page)));
  await page.screenshot({ path: path.join(OUT, "mobile-light.png") });

  await toggleAndWait(page, "dark");
  console.log("MOBILE_DARK", JSON.stringify(await state(page)));
  await page.screenshot({ path: path.join(OUT, "mobile-dark.png") });
  await ctx.close();
}

console.log("ERRORS", errors.length ? errors.join("\n") : "none");
await browser.close();
