// Convert image masters to the WebP files the site serves.
// Run from repo root:
//   node scripts/convert-webp.js
// Masters live in assets-src/ (not published); outputs go to resources/images/.

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

// [master, output]
const targets = [
  ['assets-src/home.png',     'resources/images/home.webp'],
  ['assets-src/about.png',    'resources/images/about.webp'],
  ['assets-src/contact2.png', 'resources/images/contact2.webp'],
];

(async () => {
  for (const [src, out] of targets) {
    if (!fs.existsSync(src)) { console.warn(`skip (missing): ${src}`); continue; }
    const meta = await sharp(src).metadata();
    const longest = Math.max(meta.width, meta.height);
    let img = sharp(src);
    if (longest > 1600) {
      img = img.resize({
        width:  meta.width  >= meta.height ? 1600 : null,
        height: meta.height >  meta.width  ? 1600 : null,
        fit: 'inside',
      });
    }
    await img.webp({ quality: 82, effort: 5 }).toFile(out);
    const before = fs.statSync(src).size;
    const after  = fs.statSync(out).size;
    const pct = ((1 - after / before) * 100).toFixed(0);
    console.log(`${path.basename(src).padEnd(22)} ${(before/1024)|0} KB -> ${(after/1024)|0} KB  (-${pct}%)`);
  }
})();
