// Dark-mode hero screenshot for the profile card border check.
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const BASE = process.argv[2] ?? "http://localhost:3100";
const OUT = process.argv[3] ?? "D:/tmp/shots6";
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
  args: ["--ignore-gpu-blocklist", "--enable-webgl", "--use-gl=angle", "--use-angle=swiftshader"],
});
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addInitScript(() => {
  try {
    sessionStorage.setItem("dr-intro-seen", "1");
    localStorage.setItem("dr-theme", "dark");
  } catch {}
});
const page = await ctx.newPage();
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(e.message));
await page.goto(BASE, { waitUntil: "networkidle" });
await page.waitForTimeout(3200);

const info = await page.evaluate(() => {
  const card = document.querySelector(".profile-card").getBoundingClientRect();
  const frame = document.querySelector(".portrait-frame").getBoundingClientRect();
  const snow = [...document.querySelectorAll(".snow-canvas")].map((c) => `${c.width}x${c.height}`);
  return {
    theme: document.documentElement.dataset.theme,
    card: { w: Math.round(card.width), h: Math.round(card.height) },
    gaps: { l: frame.left - card.left, t: frame.top - card.top, r: card.right - frame.right, b: card.bottom - frame.bottom },
    snow,
  };
});
console.log("DARK", JSON.stringify(info));
await page.screenshot({ path: path.join(OUT, "hero-dark.png") });
console.log("ERRORS", errors.length ? errors.join("\n") : "none");
await browser.close();
