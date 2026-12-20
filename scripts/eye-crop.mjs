// Crops the portrait eye region from fresh hero screenshots for visual verification.
import sharp from "sharp";
import path from "node:path";

const dir = process.argv[2] ?? "D:/tmp/shots";
const out = process.argv[3] ?? "D:/tmp/shots";
const jobs = [
  ["desktop-light-hero.png", "eyes-check-light.png"],
  ["desktop-dark-hero-fresh.png", "eyes-check-dark.png"],
];
for (const [src, dst] of jobs) {
  const meta = await sharp(path.join(dir, src)).metadata();
  // Portrait frame on the 1440x900 hero sits at roughly x 895..1250, y 165..700.
  const frame = { left: 880, top: 160, width: 395, height: 330 };
  const w = Math.min(frame.width, meta.width - frame.left);
  const h = Math.min(frame.height, meta.height - frame.top);
  await sharp(path.join(dir, src)).extract({ left: frame.left, top: frame.top, width: w, height: h }).png().toFile(path.join(out, dst));
  console.log("wrote", path.join(out, dst), w, h);
}
