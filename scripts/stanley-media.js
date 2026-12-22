#!/usr/bin/env node
/*
  Stanley Van Adventures: media pipeline.

  Reads full-quality masters from stanley-src/ (gitignored) and writes the
  optimised files the page serves into stanleyvanadventures/media/, plus a manifest at
  stanleyvanadventures/data/media.js with each image's size and base colour, so the page
  can reserve space and avoid layout shift.

    stanley-src/stills/<slug>.jpg|png        -> stanleyvanadventures/media/stills/<slug>-<w>.avif|webp
    stanley-src/films/<videoId>.jpg          -> stanleyvanadventures/media/films/<videoId>-<w>.avif|webp
    stanley-src/grades/<slug>.before.jpg     -> stanleyvanadventures/media/grades/<slug>.before-<w>.avif|webp
    stanley-src/grades/<slug>.after.jpg         (before and after must be the same size)
    stanley-src/sounds/<slug>.wav|flac|mp3|m4a -> stanleyvanadventures/media/sounds/<slug>.m4a + waveform peaks
                                                (sounds need ffmpeg on PATH)

  Usage:  npm run stanley-media            (only rebuilds what changed)
          npm run stanley-media -- --force (rebuild everything)
*/
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const sharp = require("sharp");

const ROOT = path.join(__dirname, "..");
const SRC = path.join(ROOT, "stanley-src");
const OUT = path.join(ROOT, "stanleyvanadventures", "media");
const MANIFEST = path.join(ROOT, "stanleyvanadventures", "data", "media.js");
const WIDTHS = [640, 1280, 1920, 2560];
const OG_SOURCE = "stills/hero-reeds";
const FORCE = process.argv.includes("--force");
const IMG = /\.(jpe?g|png|webp|tiff?)$/i;
const AUDIO = /\.(wav|flac|mp3|m4a|aac|ogg)$/i;

const list = (dir, re) =>
  fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => re.test(f)).sort() : [];
const stale = (src, out) =>
  FORCE || !fs.existsSync(out) || fs.statSync(out).mtimeMs < fs.statSync(src).mtimeMs;
const hex = (c) => "#" + [c.r, c.g, c.b].map((v) => v.toString(16).padStart(2, "0")).join("");

async function image(group, file) {
  let src = path.join(SRC, group, file);
  const slug = file.replace(IMG, "");
  if (group === "films") {
    // YouTube thumbnails often carry letterbox bars; trim them off once.
    const trimmed = path.join(SRC, ".trimmed", file);
    if (stale(src, trimmed)) {
      fs.mkdirSync(path.dirname(trimmed), { recursive: true });
      await sharp(src).trim({ background: "#000000", threshold: 24 }).toFile(trimmed);
    }
    src = trimmed;
  }
  const meta = await sharp(src).metadata();
  const widths = WIDTHS.filter((w) => w <= meta.width);
  if (!widths.length || widths[widths.length - 1] < meta.width) widths.push(Math.min(meta.width, 2560));
  const uniq = [...new Set(widths)].sort((a, b) => a - b);
  fs.mkdirSync(path.join(OUT, group), { recursive: true });
  for (const w of uniq) {
    const base = path.join(OUT, group, `${slug}-${w}`);
    if (stale(src, base + ".avif"))
      await sharp(src).resize({ width: w }).avif({ quality: 58, effort: 6 }).toFile(base + ".avif");
    if (stale(src, base + ".webp"))
      await sharp(src).resize({ width: w }).webp({ quality: 80 }).toFile(base + ".webp");
  }
  const { channels } = await sharp(src).resize(64).stats();
  const [r, g, b] = channels.map((c) => Math.round(c.mean));
  return [`${group}/${slug}`, { w: meta.width, h: meta.height, widths: uniq, color: hex({ r, g, b }) }];
}

function sound(file) {
  const src = path.join(SRC, "sounds", file);
  const slug = file.replace(AUDIO, "");
  fs.mkdirSync(path.join(OUT, "sounds"), { recursive: true });
  const out = path.join(OUT, "sounds", `${slug}.m4a`);
  if (stale(src, out))
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", src, "-vn", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", out]);
  // Mono 8 kHz PCM is plenty to draw a waveform with 160 bars.
  const pcm = execFileSync("ffmpeg", ["-v", "error", "-i", src, "-ac", "1", "-ar", "8000", "-f", "s16le", "-"], {
    maxBuffer: 1 << 30,
  });
  const samples = new Int16Array(pcm.buffer, pcm.byteOffset, Math.floor(pcm.length / 2));
  const BARS = 160;
  const per = Math.max(1, Math.floor(samples.length / BARS));
  const peaks = [];
  for (let b = 0; b < BARS; b++) {
    let sum = 0;
    for (let i = b * per; i < (b + 1) * per && i < samples.length; i++) sum += samples[i] * samples[i];
    peaks.push(Math.sqrt(sum / per) / 32768);
  }
  const max = Math.max(...peaks, 1e-6);
  return [`sounds/${slug}`, { duration: +(samples.length / 8000).toFixed(1), peaks: peaks.map((p) => +(p / max).toFixed(3)) }];
}

(async () => {
  const media = {};
  for (const group of ["stills", "films", "grades"]) {
    for (const f of list(path.join(SRC, group), IMG)) {
      const [k, v] = await image(group, f);
      media[k] = v;
      process.stdout.write(".");
    }
  }
  // Each grade pair must line up pixel for pixel.
  for (const k of Object.keys(media).filter((k) => k.endsWith(".before"))) {
    const a = media[k], b = media[k.replace(/\.before$/, ".after")];
    if (!b) throw new Error(`${k} has no matching .after file`);
    if (a.w !== b.w || a.h !== b.h) throw new Error(`${k}: before and after sizes differ`);
  }
  for (const f of list(path.join(SRC, "sounds"), AUDIO)) {
    const [k, v] = sound(f);
    media[k] = v;
  }
  if (media[OG_SOURCE]) {
    const ext = fs.readdirSync(path.join(SRC, "stills")).find((f) => f.startsWith("hero-reeds."));
    await sharp(path.join(SRC, "stills", ext)).resize(1200, 630, { fit: "cover" }).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(OUT, "og.jpg"));
  }
  const body =
    "// Generated by scripts/stanley-media.js. Do not edit by hand.\n" +
    "window.STANLEY_MEDIA = {\n" +
    Object.entries(media).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n") +
    "\n};\n";
  fs.writeFileSync(MANIFEST, body.replace(/\r\n/g, "\n"));
  console.log(`\nwrote ${Object.keys(media).length} entries to stanleyvanadventures/data/media.js`);
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
