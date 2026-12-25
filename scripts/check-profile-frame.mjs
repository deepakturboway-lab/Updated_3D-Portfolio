// Verifies the hero profile card has no inner frame/border gap.
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const BASE = process.argv[2] ?? "http://localhost:3100";
const OUT = process.argv[3] ?? "D:/tmp/shots6";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--ignore-gpu-blocklist", "--enable-webgl", "--use-gl=angle", "--use-angle=swiftshader"],
});
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addInitScript(() => {
  try {
    sessionStorage.setItem("dr-intro-seen", "1");
  } catch {}
});
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
page.on("pageerror", (e) => errors.push(e.message));

await page.goto(BASE, { waitUntil: "networkidle" });
await page.waitForTimeout(2400);

const measure = () =>
  page.evaluate(() => {
    const card = document.querySelector(".profile-card");
    const frame = document.querySelector(".portrait-frame");
    const img = [...document.querySelectorAll(".portrait-img")].find(
      (el) => getComputedStyle(el).display !== "none",
    );
    const c = card.getBoundingClientRect();
    const f = frame.getBoundingClientRect();
    const i = img.getBoundingClientRect();
    const cs = getComputedStyle(card);
    const fs = getComputedStyle(frame);
    return {
      cardPadding: cs.padding,
      cardRadius: cs.borderRadius,
      cardBorder: cs.borderTopWidth,
      frameRadius: fs.borderRadius,
      gapLeft: +(f.left - c.left).toFixed(2),
      gapTop: +(f.top - c.top).toFixed(2),
      gapRight: +(c.right - f.right).toFixed(2),
      gapBottom: +(c.bottom - f.bottom).toFixed(2),
      card: { w: Math.round(c.width), h: Math.round(c.height) },
      img: { w: Math.round(i.width), h: Math.round(i.height) },
    };
  });

console.log("LIGHT", JSON.stringify(await measure()));
await page.screenshot({ path: path.join(OUT, "hero-light.png") });

await page.click(".theme-toggle");
await page.waitForTimeout(1300);
console.log("DARK", JSON.stringify(await measure()));
await page.screenshot({ path: path.join(OUT, "hero-dark.png") });

await page.setViewportSize({ width: 390, height: 844 });
await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
await page.waitForTimeout(1000);
const mobile = await page.evaluate(() => {
  const card = document.querySelector(".profile-card").getBoundingClientRect();
  const frame = document.querySelector(".portrait-frame").getBoundingClientRect();
  return {
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
    gapLeft: +(frame.left - card.left).toFixed(2),
    card: { w: Math.round(card.width), h: Math.round(card.height) },
  };
});
console.log("MOBILE", JSON.stringify(mobile));
await page.screenshot({ path: path.join(OUT, "hero-mobile.png") });

console.log("ERRORS", errors.length ? errors.join("\n") : "none");
await browser.close();
