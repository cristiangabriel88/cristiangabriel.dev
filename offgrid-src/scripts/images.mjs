// Image pipeline for OFFGRID.
//
//   npm run images
//
// Reads scripts/sources.json, downloads each original once into assets-original/
// (not committed), then writes graded, resized WebP files to public/img/ and
// regenerates src/data/images.json, src/data/credits.json and IMAGE-CREDITS.md.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIG = path.join(ROOT, 'assets-original');
const OUT = path.join(ROOT, 'public', 'img');
const sources = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'sources.json'), 'utf8'));
const UA = { 'User-Agent': 'offgrid-concept-site/1.0 (image build script)' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const WIDTHS_FULL = [320, 800, 1600, 2400];
const WIDTHS = [320, 640, 1280, 1920];

async function download(s) {
  const file = path.join(ORIG, s.key + '.jpg');
  if (fs.existsSync(file) && fs.statSync(file).size > 20000) return file;
  // Wikimedia serves fixed thumbnail steps; ask for a large one before the multi-megabyte original.
  const tries = [];
  if (s.thumb) for (const w of [3840, 2560, 1920]) if (s.width > w) tries.push(s.thumb.replace(/\/\d+px-/, `/${w}px-`));
  tries.push(s.url);
  for (const url of tries) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const r = await fetch(url, { headers: UA });
      if (r.ok && (r.headers.get('content-type') || '').startsWith('image/')) {
        fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
        await sleep(700);
        return file;
      }
      if (r.status !== 429 && r.status < 500) break;
      await sleep(4000 * (attempt + 1));
    }
    await sleep(700);
  }
  throw new Error('could not download ' + s.key);
}

const toHex = ({ r, g, b }) => '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

async function build(s) {
  const file = await download(s);
  let img = sharp(file, { failOn: 'none' }).rotate();
  const meta = await img.metadata();
  let { width: w, height: h } = meta;
  if (meta.orientation && meta.orientation >= 5) [w, h] = [h, w];
  if (s.extract) {
    const [l, t, ew, eh] = s.extract;
    const region = { left: Math.round(l * w), top: Math.round(t * h), width: Math.round(ew * w), height: Math.round(eh * h) };
    img = sharp(await img.extract(region).toBuffer());
    w = region.width;
    h = region.height;
  }
  // One grade for the whole campaign: colour held back a little, so the photographs sit together.
  if (s.tint) img = img.grayscale().tint(s.tint).modulate({ brightness: 0.92 });
  else img = img.modulate({ saturation: s.sat ?? 0.86, brightness: s.bri ?? 1 });
  const graded = await img.toBuffer();

  const widths = (s.full ? WIDTHS_FULL : WIDTHS).filter((x, i) => i === 0 || x <= w * 1.05);
  for (const width of widths) {
    await sharp(graded)
      .resize({ width: Math.min(width, w), withoutEnlargement: true })
      .webp({ quality: width <= 320 ? 66 : 76, effort: 5 })
      .toFile(path.join(OUT, `${s.key}-${width}.webp`));
  }
  const { dominant } = await sharp(graded).resize(64).stats();
  return { w, h, color: toHex(dominant), widths };
}

fs.mkdirSync(ORIG, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });
const manifest = {};
for (const s of sources) {
  manifest[s.key] = await build(s);
  console.log('ok', s.key, manifest[s.key].w + 'x' + manifest[s.key].h);
}
fs.writeFileSync(path.join(ROOT, 'src', 'data', 'images.json'), JSON.stringify(manifest, null, 1) + '\n');

const credits = sources.map((s) => ({ key: s.key, title: s.title, author: s.author, license: s.license, source: s.source, url: s.page }));
fs.writeFileSync(path.join(ROOT, 'src', 'data', 'credits.json'), JSON.stringify(credits, null, 1) + '\n');

const md = [
  '# OFFGRID image sources',
  '',
  'Every photograph used on the site, with its author, licence and source page. All of them are',
  'in the public domain or released under CC0 1.0, so no attribution is required; it is given anyway.',
  'Photographs are resized, lightly desaturated and in two cases cropped or tinted by `scripts/images.mjs`.',
  '',
  'The product elevation drawings, the wordmark, the favicon, the contour map and the share card',
  'are original work made for this project. No photograph is presented as an OFFGRID product.',
  '',
  '| Used as | Title | Author | Licence | Source |',
  '| --- | --- | --- | --- | --- |',
  ...sources.map((s) => `| \`${s.key}\` | ${s.title.replace(/\|/g, '/')} | ${s.author.replace(/\|/g, '/')} | ${s.license} | [${s.source}](${s.page}) |`),
  '',
];
fs.writeFileSync(path.join(ROOT, 'IMAGE-CREDITS.md'), md.join('\n'));
console.log('wrote', Object.keys(manifest).length, 'images');
