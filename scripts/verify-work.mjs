// Targeted verification for the Work section copy + icon edits.
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

const BASE = process.argv[2] ?? "http://localhost:3100";
const OUT = process.argv[3] ?? "D:/tmp/shots4";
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

await page.evaluate(() => {
  const el = document.getElementById("work");
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 70, behavior: "instant" });
});
await page.waitForTimeout(1600);

const cards = await page.evaluate(() =>
  [...document.querySelectorAll(".project-card")].map((card) => {
    const q = (s) => card.querySelector(s)?.textContent?.replace(/\s+/g, " ").trim();
    return {
      title: q(".project-card__title"),
      tags: [...card.querySelectorAll(".project-tag")].map((t) => t.textContent.trim()),
      tagline: q(".project-card__tagline"),
      blurb: q(".project-card__blurb"),
      stack: [...card.querySelectorAll(".project-stack__icon")].map((i) => i.getAttribute("title")),
      stackSvgsOk: [...card.querySelectorAll(".project-stack__icon svg path")].map((p) => (p.getAttribute("d") || "").length > 10),
      overflow: (() => {
        const inner = card.querySelector(".project-card__inner");
        return inner ? inner.scrollHeight - inner.clientHeight : null;
      })(),
    };
  }),
);
console.log("CARDS", JSON.stringify(cards, null, 2));
await page.screenshot({ path: path.join(OUT, "work-light.png") });

// First project dialog
await page.click(".project-open");
await page.waitForTimeout(800);
const dialog = await page.evaluate(() => {
  const d = document.querySelector("dialog.project-dialog");
  if (!d) return null;
  const q = (s) => d.querySelector(s)?.textContent?.replace(/\s+/g, " ").trim();
  const r = d.getBoundingClientRect();
  return {
    open: d.open,
    rect: { left: Math.round(r.left), top: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) },
    title: q("#project-dialog-title"),
    tags: [...d.querySelectorAll(".dialog__top .project-tag")].map((t) => t.textContent.trim()),
    meta: [...d.querySelectorAll(".dialog__meta div")].map((x) => `${x.querySelector("dt")?.textContent}: ${x.querySelector("dd")?.textContent}`),
    tagline: q(".dialog__tagline"),
    description: q(".dialog__body"),
    approach: [...d.querySelectorAll(".dialog__approach li")].map((li) => li.textContent.replace(/\s+/g, " ").trim()),
    stack: [...d.querySelectorAll(".dialog__stack > span")].map((c) => c.textContent.replace(/\s+/g, " ").trim()),
    dialogOverflow: d.scrollHeight - d.clientHeight,
  };
});
console.log("DIALOG", JSON.stringify(dialog, null, 2));
await page.screenshot({ path: path.join(OUT, "work-dialog.png") });
await page.keyboard.press("Escape");
await page.waitForTimeout(400);

// Mobile width check of the work section
await page.setViewportSize({ width: 390, height: 844 });
await page.evaluate(() => {
  const el = document.getElementById("work");
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 70, behavior: "instant" });
});
await page.waitForTimeout(1200);
const mobile = await page.evaluate(() => ({
  sw: document.documentElement.scrollWidth,
  cw: document.documentElement.clientWidth,
  firstTitle: document.querySelector(".project-card__title")?.textContent,
}));
console.log("MOBILE", JSON.stringify(mobile));
await page.screenshot({ path: path.join(OUT, "work-mobile.png") });

console.log("ERRORS", errors.length ? errors.join("\n") : "none");
await browser.close();
