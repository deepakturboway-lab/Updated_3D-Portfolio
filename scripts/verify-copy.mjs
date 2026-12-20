// Targeted verification for the hero eyebrow + Journey copy edits.
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const BASE = process.argv[2] ?? "http://localhost:3100";
const OUT = process.argv[3] ?? "D:/tmp/shots3";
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
await page.waitForTimeout(2600);

const hero = await page.evaluate(() => ({
  eyebrow: document.querySelector(".hero__eyebrow")?.innerText.replace(/\s+/g, " ").trim(),
  hasPlain: !!document.querySelector(".eyebrow-plain"),
  heroHasGlassHorizon: (document.querySelector(".hero")?.textContent ?? "").includes("Glass Horizon"),
  portraitTag: document.querySelectorAll(".portrait-tag").length,
  cardHasPortrait2026: (document.querySelector(".profile-card")?.textContent ?? "").includes("Portrait · 2026"),
  cardText: document.querySelector(".profile-card")?.innerText.replace(/\s+/g, " ").trim(),
}));
console.log("HERO", JSON.stringify(hero));
await page.screenshot({ path: path.join(OUT, "hero-light.png") });

await page.evaluate(() => {
  const el = document.getElementById("journey");
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 70, behavior: "instant" });
});
await page.waitForTimeout(1500);

const journey = await page.evaluate(() => ({
  eduEyebrow: document.querySelector(".edu-card__eyebrow")?.innerText.replace(/\s+/g, " ").trim(),
  degree: document.querySelector(".edu-card__degree")?.textContent.trim(),
  certTitle: document.querySelector(".cert-card__title")?.innerText.replace(/\s+/g, " ").trim(),
  certs: [...document.querySelectorAll(".cert-row")].map((li) => ({
    name: li.querySelector(".cert-row__name")?.textContent.trim(),
    issuer: li.querySelector(".cert-row__issuer")?.textContent.trim(),
    status: li.querySelector(".cert-row__status")?.textContent.trim(),
  })),
  certOverflow: (() => {
    const card = document.querySelector(".cert-card");
    return card ? card.scrollHeight - card.clientHeight : null;
  })(),
}));
console.log("JOURNEY", JSON.stringify(journey, null, 1));
await page.screenshot({ path: path.join(OUT, "journey-light.png") });

// Mobile hero check (eyebrow chip only)
await page.setViewportSize({ width: 390, height: 844 });
await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
await page.waitForTimeout(900);
const mobile = await page.evaluate(() => ({
  sw: document.documentElement.scrollWidth,
  cw: document.documentElement.clientWidth,
  eyebrow: document.querySelector(".hero__eyebrow")?.innerText.replace(/\s+/g, " ").trim(),
}));
console.log("MOBILE", JSON.stringify(mobile));
await page.screenshot({ path: path.join(OUT, "hero-mobile.png") });

console.log("ERRORS", errors.length ? errors.join("\n") : "none");
await browser.close();
