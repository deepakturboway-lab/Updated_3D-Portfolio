// Visual + console QA for the built site using the locally installed Chrome.
// Usage: node scripts/qa.mjs [baseUrl] [outDir]
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const BASE = process.argv[2] ?? "http://localhost:3100";
const OUT = process.argv[3] ?? "D:/tmp/shots";
const CHROME = process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--ignore-gpu-blocklist", "--enable-webgl", "--use-gl=angle", "--use-angle=swiftshader", "--disable-dev-shm-usage"],
});

const logs = [];
async function makePage(viewport, opts = {}) {
  const ctx = await browser.newContext({
    viewport,
    deviceScaleFactor: opts.dsf ?? 1,
    colorScheme: opts.colorScheme ?? "light",
    hasTouch: !!opts.touch,
    isMobile: !!opts.mobile,
    reducedMotion: opts.reducedMotion ?? "no-preference",
  });
  await ctx.addInitScript(() => {
    try {
      sessionStorage.setItem("dr-intro-seen", "1");
    } catch {}
  });
  const page = await ctx.newPage();
  page.on("console", (msg) => {
    if (["error", "warning"].includes(msg.type())) logs.push(`[${msg.type()}] ${msg.text()}`);
  });
  page.on("pageerror", (err) => logs.push(`[pageerror] ${err.message}`));
  return { ctx, page };
}

async function shot(page, name) {
  await page.screenshot({ path: path.join(OUT, name), animations: "disabled" });
}

// ---------- Desktop light ----------
{
  const { ctx, page } = await makePage({ width: 1440, height: 900 }, { dsf: 1 });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(2600);
  await shot(page, "desktop-light-hero.png");
  const info = await page.evaluate(() => ({
    theme: document.documentElement.dataset.theme,
    title: document.title,
    canvases: [...document.querySelectorAll("canvas")].map((c) => `${c.className}:${c.width}x${c.height}`),
    heroTitle: document.querySelector(".hero__title")?.textContent,
    scrollH: document.documentElement.scrollHeight,
    navActive: document.querySelector(".nav-link.is-active")?.textContent,
  }));
  console.log("LIGHT", JSON.stringify(info));

  // Scroll through sections
  for (const [id, file] of [
    ["about", "desktop-light-about.png"],
    ["skills", "desktop-light-skills.png"],
    ["work", "desktop-light-work.png"],
    ["journey", "desktop-light-journey.png"],
    ["contact", "desktop-light-contact.png"],
  ]) {
    await page.evaluate((sid) => {
      const el = document.getElementById(sid);
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 70, behavior: "instant" });
    }, id);
    await page.waitForTimeout(1300);
    await shot(page, file);
  }
  // avatar chip visible after hero?
  const chip = await page.evaluate(() => {
    const el = document.querySelector(".avatar-chip");
    return el ? { cls: el.className, opacity: getComputedStyle(el).opacity } : null;
  });
  console.log("AVATAR_CHIP", JSON.stringify(chip));

  // Footer
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await page.waitForTimeout(1000);
  await shot(page, "desktop-light-footer.png");

  // Back to top, then switch theme via the real button
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(700);
  await page.click(".theme-toggle");
  await page.waitForTimeout(1600);
  const theme = await page.evaluate(() => document.documentElement.dataset.theme);
  console.log("AFTER_TOGGLE", theme);
  await page.waitForTimeout(500);
  await shot(page, "desktop-dark-hero.png");
  await ctx.close();
}

// ---------- Desktop dark sections ----------
{
  const { ctx, page } = await makePage({ width: 1440, height: 900 }, { colorScheme: "dark" });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(2400);
  await shot(page, "desktop-dark-hero-fresh.png");
  for (const [id, file] of [
    ["skills", "desktop-dark-skills.png"],
    ["work", "desktop-dark-work.png"],
  ]) {
    await page.evaluate((sid) => {
      const el = document.getElementById(sid);
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 70, behavior: "instant" });
    }, id);
    await page.waitForTimeout(1300);
    await shot(page, file);
  }
  // Dialog check
  await page.evaluate(() => {
    const el = document.getElementById("work");
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 70, behavior: "instant" });
  });
  await page.waitForTimeout(600);
  await page.click(".project-open");
  await page.waitForTimeout(700);
  await shot(page, "desktop-dark-dialog.png");
  const dlg = await page.evaluate(() => {
    const d = document.querySelector("dialog.project-dialog");
    return d ? { open: d.open, title: d.querySelector(".dialog__title")?.textContent } : null;
  });
  console.log("DIALOG", JSON.stringify(dlg));
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  await ctx.close();
}

// ---------- Mobile ----------
{
  const { ctx, page } = await makePage({ width: 390, height: 844 }, { mobile: true, touch: true, dsf: 2 });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(2200);
  await shot(page, "mobile-light-hero.png");
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight * 0.22, behavior: "instant" }));
  await page.waitForTimeout(1200);
  await shot(page, "mobile-light-mid.png");
  // open menu
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(500);
  await page.click(".menu-btn");
  await page.waitForTimeout(600);
  await shot(page, "mobile-light-menu.png");
  const overflow = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  console.log("MOBILE_OVERFLOW", JSON.stringify(overflow));
  await ctx.close();
}

// ---------- Reduced motion ----------
{
  const { ctx, page } = await makePage({ width: 1440, height: 900 }, { reducedMotion: "reduce" });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  await shot(page, "desktop-reduced.png");
  const rm = await page.evaluate(() => ({
    motionClass: document.documentElement.classList.contains("js-motion"),
    intro: !!document.querySelector(".intro"),
    cursor: document.documentElement.classList.contains("has-cursor"),
  }));
  console.log("REDUCED", JSON.stringify(rm));
  await ctx.close();
}

console.log("CONSOLE_LOGS", logs.length ? "\n" + [...new Set(logs)].join("\n") : "none");
await browser.close();
