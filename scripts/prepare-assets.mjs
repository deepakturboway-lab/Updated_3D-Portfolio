// Prepares every image the site ships with.
// Source art lives in design/reference/ (never bundled); results go to public/images.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const REF = path.join(ROOT, "design", "reference");
const OUT = path.join(ROOT, "public", "images");
fs.mkdirSync(OUT, { recursive: true });

const kb = (p) => `${(fs.statSync(p).size / 1024).toFixed(0)} KB`;

async function lqip(file, width = 24) {
  const buf = await sharp(file).resize({ width }).webp({ quality: 40 }).toBuffer();
  return `data:image/webp;base64,${buf.toString("base64")}`;
}

async function buildBackground(name, src) {
  const input = path.join(REF, src);
  const base = sharp(input).resize(2560, 1440, { kernel: "lanczos3", fit: "cover" }).sharpen({ sigma: 0.65, m1: 0.6, m2: 0.4 });

  const largeAvif = path.join(OUT, `${name}-2560.avif`);
  const largeWebp = path.join(OUT, `${name}-2560.webp`);
  const smallAvif = path.join(OUT, `${name}-1280.avif`);
  const smallWebp = path.join(OUT, `${name}-1280.webp`);

  await base.clone().avif({ quality: 52, effort: 6, chromaSubsampling: "4:2:0" }).toFile(largeAvif);
  await base.clone().webp({ quality: 84, effort: 5 }).toFile(largeWebp);
  await base.clone().resize(1280, 720).avif({ quality: 50, effort: 6 }).toFile(smallAvif);
  await base.clone().resize(1280, 720).webp({ quality: 80, effort: 5 }).toFile(smallWebp);

  const lq = await lqip(input);
  console.log(`${name}: ${kb(largeAvif)} avif / ${kb(largeWebp)} webp / ${kb(smallAvif)} small avif / ${kb(smallWebp)} small webp`);
  return { lqip: lq };
}

async function buildPortrait() {
  const input = path.join(REF, "portrait.png");
  const trimmed = await sharp(input).trim({ threshold: 1 }).png().toBuffer();
  const meta = await sharp(trimmed).metadata();
  console.log(`portrait trimmed: ${meta.width}x${meta.height}`);

  // Debug grid for calibrating eye anchors (written to D:/tmp, not shipped)
  const W = 900;
  const H = Math.round((W * meta.height) / meta.width);
  const gridSvg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    ${Array.from({ length: 19 }, (_, i) => i * 5).map((p) => `<line x1="0" y1="${(p / 100) * H}" x2="${W}" y2="${(p / 100) * H}" stroke="${p % 10 === 0 ? "#00e5ff" : "#ffffff"}" stroke-width="${p % 10 === 0 ? 2 : 1}" opacity="0.7"/><text x="6" y="${(p / 100) * H - 4}" font-size="16" fill="#00e5ff" font-family="Arial">${p}%</text>`).join("")}
    ${Array.from({ length: 19 }, (_, i) => i * 5).map((p) => `<line x1="${(p / 100) * W}" y1="0" x2="${(p / 100) * W}" y2="${H}" stroke="${p % 10 === 0 ? "#00e5ff" : "#ffffff"}" stroke-width="${p % 10 === 0 ? 2 : 1}" opacity="0.7"/><text x="${(p / 100) * W + 4}" y="18" font-size="16" fill="#00e5ff" font-family="Arial">${p}%</text>`).join("")}
  </svg>`;
  const trimmedGrid = await sharp(trimmed).resize({ width: W }).png().toBuffer();
  await sharp({ create: { width: W, height: H, channels: 3, background: "#3b4a63" } })
    .composite([{ input: trimmedGrid, top: 0, left: 0 }, { input: Buffer.from(gridSvg), top: 0, left: 0 }])
    .jpeg({ quality: 82 })
    .toFile(path.join("D:", "tmp", "portrait-grid.jpg"));

  const large = await sharp(trimmed).resize({ width: 900 }).webp({ quality: 90, alphaQuality: 100, effort: 6 }).toFile(path.join(OUT, "portrait-900.webp"));
  const small = await sharp(trimmed).resize({ width: 360 }).webp({ quality: 86, alphaQuality: 100, effort: 6 }).toFile(path.join(OUT, "portrait-360.webp"));
  console.log(`portrait: ${kb(path.join(OUT, "portrait-900.webp"))} / ${kb(path.join(OUT, "portrait-360.webp"))}`);

  // 48x64 alpha grid used by the snow collision system
  const COLS = 48;
  const ROWS = 64;
  const raw = await sharp(trimmed).resize(COLS, ROWS, { fit: "fill" }).ensureAlpha().raw().toBuffer();
  const data = [];
  for (let i = 0; i < COLS * ROWS; i++) data.push(raw[i * 4 + 3] > 96 ? 1 : 0);
  fs.writeFileSync(
    path.join(OUT, "portrait-mask.json"),
    JSON.stringify({ cols: COLS, rows: ROWS, aspect: meta.width / meta.height, data: data.join("") }),
  );

  // Small favicon-ready monogram is SVG; nothing else needed here.
  return { largeW: large.width, largeH: large.height, smallW: small.width, smallH: small.height };
}

// Light-mode portrait: the uploaded studio photo (opaque, 3:4) shown full-bleed in the card.
async function buildLightPortrait() {
  const input = path.join(REF, "portrait-light.jpg");
  if (!fs.existsSync(input)) {
    console.warn("portrait-light.jpg missing — skipping light portrait");
    return null;
  }
  const meta = await sharp(input).metadata();
  console.log(`portrait-light: ${meta.width}x${meta.height}`);

  const large = await sharp(input)
    .resize({ width: 864, withoutEnlargement: true })
    .webp({ quality: 88, effort: 6 })
    .toFile(path.join(OUT, "portrait-light-864.webp"));
  const small = await sharp(input)
    .resize({ width: 432 })
    .webp({ quality: 84, effort: 6 })
    .toFile(path.join(OUT, "portrait-light-432.webp"));
  console.log(`portrait-light: ${kb(path.join(OUT, "portrait-light-864.webp"))} / ${kb(path.join(OUT, "portrait-light-432.webp"))}`);
  return { largeW: large.width, largeH: large.height, smallW: small.width, smallH: small.height };
}

const light = await buildBackground("bg-light", "bg-light.png");
const dark = await buildBackground("bg-dark", "bg-dark.png");
const portrait = await buildPortrait();
const portraitLight = await buildLightPortrait();

const lightPortraitBlock = portraitLight
  ? `
  portraitLight: {
    src: "/images/portrait-light-864.webp",
    small: "/images/portrait-light-432.webp",
    width: ${portraitLight.largeW},
    height: ${portraitLight.largeH},
    aspect: ${(portraitLight.largeW / portraitLight.largeH).toFixed(5)},
  },`
  : "";

const ts = `// AUTO-GENERATED by scripts/prepare-assets.mjs
export const ASSETS = {
  bgLight: {
    lqip: ${JSON.stringify(light.lqip)},
    avif: "/images/bg-light-2560.avif",
    avifSmall: "/images/bg-light-1280.avif",
    webp: "/images/bg-light-2560.webp",
    webpSmall: "/images/bg-light-1280.webp",
  },
  bgDark: {
    lqip: ${JSON.stringify(dark.lqip)},
    avif: "/images/bg-dark-2560.avif",
    avifSmall: "/images/bg-dark-1280.avif",
    webp: "/images/bg-dark-2560.webp",
    webpSmall: "/images/bg-dark-1280.webp",
  },
  portrait: {
    src: "/images/portrait-900.webp",
    small: "/images/portrait-360.webp",
    width: ${portrait.largeW},
    height: ${portrait.largeH},
    aspect: ${(portrait.largeW / portrait.largeH).toFixed(5)},
  },${lightPortraitBlock}
} as const;
`;
fs.writeFileSync(path.join(ROOT, "src", "content", "assets.ts"), ts);
console.log("Wrote src/content/assets.ts");
