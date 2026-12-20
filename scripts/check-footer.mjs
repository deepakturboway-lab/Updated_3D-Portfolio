// Verifies the footer brand line under DEEPAK R.
import fs from "node:fs";
import { chromium } from "playwright-core";

const BASE = process.argv[2] ?? "http://localhost:3100";
const OUT = process.argv[3] ?? "D:/tmp/shots5";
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
await page.waitForTimeout(2200);
await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
await page.waitForTimeout(1400);

const footer = await page.evaluate(() => {
  const el = document.querySelector(".footer__brand");
  const r = el.getBoundingClientRect();
  return {
    strong: el.querySelector("strong")?.textContent.trim(),
    sub: el.querySelector("span:not(.brand__mark)")?.textContent.trim(),
    hasGlassHorizon: (document.querySelector(".footer")?.textContent ?? "").includes("Glass Horizon"),
    rect: { w: Math.round(r.width), h: Math.round(r.height) },
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
  };
});
console.log("FOOTER", JSON.stringify(footer));
await page.screenshot({ path: `${OUT}/footer.png` });

await page.setViewportSize({ width: 390, height: 844 });
await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
await page.waitForTimeout(1000);
const mobile = await page.evaluate(() => ({
  sub: document.querySelector(".footer__brand span:not(.brand__mark)")?.textContent.trim(),
  sw: document.documentElement.scrollWidth,
  cw: document.documentElement.clientWidth,
}));
console.log("MOBILE", JSON.stringify(mobile));
await page.screenshot({ path: `${OUT}/footer-mobile.png` });

console.log("ERRORS", errors.length ? errors.join("\n") : "none");
await browser.close();
