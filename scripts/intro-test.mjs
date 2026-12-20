import { chromium } from "playwright-core";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const BASE = process.argv[2] ?? "http://localhost:3100";
const browser = await chromium.launch({ executablePath: CHROME, headless: true });

async function probe(label, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: opts.reduce ? "reduce" : "no-preference" });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("PE", e.message));
  await page.addInitScript(() => {
    window.__log = [];
    const t0 = performance.now();
    const state = () => {
      const el = document.querySelector(".intro");
      const root = document.documentElement;
      if (!root) return "";
      return `intro=${el ? (el.className.replace("intro", "").trim() || "shown") + "/disp:" + getComputedStyle(el).display + "/op:" + (+getComputedStyle(el).opacity).toFixed(2) + "/vis:" + getComputedStyle(el).visibility : "none"} off=${root.classList.contains("intro-off")} seen=${sessionStorage.getItem("dr-intro-seen")}`;
    };
    const tick = () => {
      const s = state();
      if (!window.__log.length || window.__log[window.__log.length - 1].s !== s) {
        window.__log.push({ t: Math.round(performance.now() - t0), s });
      }
      if (performance.now() - t0 < (window.__limit || 6500)) setTimeout(tick, 80);
    };
    setTimeout(tick, 0);
  });
  await page.goto(BASE, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(opts.wait ?? 6800);
  const log = await page.evaluate(() => window.__log.map((r) => `${r.t} ${r.s}`));
  console.log("=== " + label + " ===");
  console.log(log.join("\n"));
  return { ctx, page };
}

{
  const { ctx, page } = await probe("FRESH");
  await page.evaluate(() => { window.__log = []; window.__limit = performance.now() + 1500; });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1700);
  console.log("--- reload same session ---");
  console.log((await page.evaluate(() => window.__log.map((r) => `${r.t} ${r.s}`))).join("\n"));
  await ctx.close();
}
{
  const { ctx } = await probe("REDUCED", { reduce: true, wait: 3500 });
  await ctx.close();
}
await browser.close();
