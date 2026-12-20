// Measures how strongly the atmosphere canvas contributes on the hero screen.
import { chromium } from "playwright-core";
import sharp from "sharp";

const BASE = "http://localhost:3100";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--ignore-gpu-blocklist", "--enable-webgl", "--use-gl=angle", "--use-angle=swiftshader"],
});

for (const [theme, name] of [["light", "rays"], ["dark", "snowsky"]]) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: theme });
  await ctx.addInitScript(() => {
    try { sessionStorage.setItem("dr-intro-seen", "1"); localStorage.setItem("dr-theme", document ? "light" : "light"); } catch {}
  });
  await ctx.addInitScript((t) => { try { localStorage.setItem("dr-theme", t); } catch {} }, theme);
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(2600);
  // hide overlays so only backdrop + atmosphere canvas remain, freeze animations/ray drift is fine
  await page.evaluate(() => {
    for (const sel of [".nav-wrap", ".hero", ".vignette", ".grain-overlay", ".cursor", ".intro"]) {
      document.querySelectorAll(sel).forEach((el) => el.style.setProperty("visibility", "hidden", "important"));
    }
  });
  await page.waitForTimeout(250);
  const withCanvas = await page.screenshot();
  await page.evaluate(() => { const c = document.querySelector(".atmosphere-canvas"); if (c) c.style.setProperty("visibility", "hidden", "important"); });
  await page.waitForTimeout(200);
  const without = await page.screenshot();
  const a = await sharp(withCanvas).raw().toBuffer({ resolveWithObject: true });
  const b = await sharp(without).raw().toBuffer({ resolveWithObject: true });
  const n = a.data.length;
  let sum = 0, max = 0, changed = 0;
  const diff = Buffer.alloc(n);
  for (let i = 0; i < n; i += 3) {
    const d0 = Math.abs(a.data[i] - b.data[i]);
    const d1 = Math.abs(a.data[i + 1] - b.data[i + 1]);
    const d2 = Math.abs(a.data[i + 2] - b.data[i + 2]);
    const m = Math.max(d0, d1, d2);
    sum += d0 + d1 + d2;
    if (m > max) max = m;
    if (m > 6) changed++;
    const boost = Math.min(255, (d0 + d1 + d2) * 4);
    diff[i] = boost; diff[i + 1] = boost; diff[i + 2] = boost;
  }
  await sharp(diff, { raw: { width: a.info.width, height: a.info.height, channels: 3 } }).png().toFile(`D:/tmp/shots/diff-${name}.png`);
  await sharp(withCanvas).toFile(`D:/tmp/shots/canvas-only-${name}.png`);
  console.log(theme, "avgDiff", (sum / (n / 3)).toFixed(2), "maxDiff", max, "pixels>6", ((changed / (n / 3)) * 100).toFixed(1) + "%");
  await ctx.close();
}
await browser.close();
