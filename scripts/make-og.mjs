// Builds public/og.jpg (1200×630) from the light background + portrait + type.
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const bg = path.join(ROOT, "design", "reference", "bg-light.png");
const portrait = path.join(ROOT, "design", "reference", "portrait.png");
const out = path.join(ROOT, "public", "og.jpg");

const W = 1200;
const H = 630;

const base = await sharp(bg).resize(W, H, { fit: "cover", position: "centre" }).toBuffer();

const personH = 590;
const person = await sharp(portrait).trim({ threshold: 1 }).resize({ height: personH }).png().toBuffer();
const personMeta = await sharp(person).metadata();

const overlay = Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="veil" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#f2f9ff" stop-opacity="0.88"/>
      <stop offset="0.5" stop-color="#eaf6ff" stop-opacity="0.62"/>
      <stop offset="0.78" stop-color="#eaf6ff" stop-opacity="0.1"/>
      <stop offset="1" stop-color="#eaf6ff" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="halo" cx="0.76" cy="0.42" r="0.34">
      <stop offset="0" stop-color="#fff3d6" stop-opacity="0.95"/>
      <stop offset="0.55" stop-color="#ffdca4" stop-opacity="0.45"/>
      <stop offset="1" stop-color="#ffdca4" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#veil)"/>
  <rect width="${W}" height="${H}" fill="url(#halo)"/>
  <g font-family="Georgia, 'Times New Roman', serif">
    <text x="64" y="128" font-family="Arial, Helvetica, sans-serif" font-size="17" font-weight="700" letter-spacing="5" fill="#2947ff">GLASS HORIZON · PORTFOLIO 2026</text>
    <text x="58" y="270" font-size="108" font-weight="700" letter-spacing="-2" fill="#07131f">DEEPAK <tspan font-style="italic" fill="#2947ff">R</tspan></text>
    <text x="64" y="334" font-size="27" font-style="italic" fill="#1d3552">AI &amp; ML Student · Graphic Designer · AI Engineer</text>
  </g>
  <g font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="600" fill="#23384f">
    <rect x="64" y="382" width="372" height="52" rx="26" fill="#ffffff" fill-opacity="0.62" stroke="#ffffff" stroke-opacity="0.9"/>
    <circle cx="92" cy="408" r="6" fill="#2947ff"/>
    <text x="110" y="415">Sunlit coast by day · snowfall by night</text>
  </g>
  <g font-family="Arial, Helvetica, sans-serif" font-size="19" font-weight="700" fill="#07131f">
    <text x="64" y="530">Next.js · React Three Fiber · GSAP</text>
    <text x="64" y="562" font-weight="500" fill="#48627f" font-size="17">deepakr.in3@gmail.com</text>
  </g>
</svg>`);

await sharp(base)
  .composite([
    { input: overlay, top: 0, left: 0 },
    { input: person, top: H - personH + 6, left: W - Math.round(personMeta.width ?? 380) - 70 },
  ])
  .jpeg({ quality: 86, mozjpeg: true })
  .toFile(out);

console.log("Wrote public/og.jpg", personMeta.width, "x", personMeta.height);
