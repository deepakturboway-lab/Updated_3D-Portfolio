// Ad-hoc diagnostics: reveal visibility after scrolling + mobile overflow culprits.
import { chromium } from "playwright-core";

const BASE = process.argv[2] ?? "http://localhost:3100";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--ignore-gpu-blocklist", "--enable-webgl", "--use-gl=angle", "--use-angle=swiftshader"],
});

// 1) Desktop reveal diagnosis
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(() => { try { sessionStorage.setItem("dr-intro-seen", "1"); } catch {} });
  const page = await ctx.newPage();
  page.on("console", (m) => { if (["error", "warning"].includes(m.type())) console.log("CONSOLE", m.type(), m.text().slice(0, 200)); });
  page.on("pageerror", (e) => console.log("PAGEERROR", e.message));
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(2200);

  const read = () => page.evaluate(() => {
    const heads = [...document.querySelectorAll("#about [data-reveal], #skills [data-reveal]")].slice(0, 5);
    return {
      y: Math.round(window.scrollY),
      htmlClass: document.documentElement.className,
      items: heads.map((el) => ({
        cls: el.className.slice(0, 24),
        op: getComputedStyle(el).opacity,
        inline: (el.getAttribute("style") ?? "").slice(0, 120),
        top: Math.round(el.getBoundingClientRect().top),
      })),
    };
  });
  console.log("BEFORE", JSON.stringify(await read(), null, 1));

  // smooth-ish scroll to about
  await page.evaluate(() => {
    const el = document.getElementById("about");
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 70, behavior: "smooth" });
  });
  await page.waitForTimeout(2500);
  console.log("AFTER_SMOOTH", JSON.stringify(await read(), null, 1));

  // jump further to skills
  await page.evaluate(() => {
    const el = document.getElementById("skills");
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 70, behavior: "instant" });
  });
  await page.waitForTimeout(2000);
  console.log("AFTER_JUMP", JSON.stringify(await read(), null, 1));

  // wheel-driven scroll test to work section
  await page.mouse.move(700, 500);
  for (let i = 0; i < 14; i++) { await page.mouse.wheel(0, 600); await page.waitForTimeout(120); }
  await page.waitForTimeout(1800);
  const work = await page.evaluate(() => {
    const el = document.querySelector("#work [data-reveal]");
    return el ? { y: Math.round(window.scrollY), top: Math.round(el.getBoundingClientRect().top), op: getComputedStyle(el).opacity, inline: (el.getAttribute("style") ?? "").slice(0, 140) } : null;
  });
  console.log("WHEEL_WORK", JSON.stringify(work));
  await ctx.close();
}

// 2) Mobile overflow diagnosis
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await ctx.addInitScript(() => { try { sessionStorage.setItem("dr-intro-seen", "1"); } catch {} });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(1800);
  const wide = await page.evaluate(() => {
    const cw = document.documentElement.clientWidth;
    const out = [];
    document.querySelectorAll("body *").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && (r.right > cw + 1 || r.left < -1)) {
        // skip elements inside overflow-clipped ancestors
        let p = el.parentElement, clipped = false;
        while (p && p !== document.body) {
          const s = getComputedStyle(p);
          if (s.overflowX === "hidden" || s.overflowX === "clip" || s.overflow === "hidden" || s.overflow === "clip") { clipped = true; break; }
          p = p.parentElement;
        }
        out.push({
          tag: el.tagName.toLowerCase(),
          cls: (el.getAttribute("class") ?? "").slice(0, 46),
          l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width),
          pos: getComputedStyle(el).position, clipped,
          scrollW: document.documentElement.scrollWidth,
        });
      }
    });
    return { cw, sw: document.documentElement.scrollWidth, bodySw: document.body.scrollWidth, items: out.filter((i) => !i.clipped).slice(0, 25), clippedCount: out.filter((i) => i.clipped).length };
  });
  console.log("MOBILE_WIDE", JSON.stringify(wide, null, 1));
  await ctx.close();
}

await browser.close();
