'use strict';
// Assemble dist/: the only folder that gets published. Copies the runtime files
// (and nothing else), so src/, scripts/, notes, node_modules etc. stay private.
// Called at the end of `npm run build`; also runnable on its own.
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

// Root-level files the site serves.
const FILES = [
  'index.html', '404.html', 'favicon.svg', 'robots.txt', 'sitemap.xml', 'feed.xml',
  '_headers', '_redirects',
];
// Root-level extensions served as-is (the compiled *.js and the stylesheets).
const ROOT_EXT = /\.(js|css)$/;
// Folders served as-is (homepage assets + project subpages).
const DIRS = [
  'vendor', 'resources',
  'tapedeck', 'Quickpaste', 'hinata', 'vers', 'aethr', 'offgrid', 'seperformance', 'light-and-matter',
  // The 2023 site, linked from the "2023" entry in the About timeline. Self-contained.
  'archive/old design',
];
// Never published, even inside the folders above.
const SKIP = (name) => name.endsWith('.md') || name === '.gitkeep' || name === '.DS_Store';

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    if (SKIP(entry.name)) continue;
    const src = path.join(from, entry.name);
    const dst = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(src, dst);
    else fs.copyFileSync(src, dst);
  }
}

function buildDist() {
  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST);
  for (const f of FILES) fs.copyFileSync(path.join(ROOT, f), path.join(DIST, f));
  for (const f of fs.readdirSync(ROOT)) {
    if (ROOT_EXT.test(f) && fs.statSync(path.join(ROOT, f)).isFile()) {
      fs.copyFileSync(path.join(ROOT, f), path.join(DIST, f));
    }
  }
  for (const d of DIRS) copyDir(path.join(ROOT, d), path.join(DIST, d));
  writeSecurityTxt();
}

// RFC 9116 security.txt. Generated (not checked in) so its required Expires
// field is always one year past the latest deploy and never goes stale.
function writeSecurityTxt() {
  const expires = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
  expires.setUTCHours(0, 0, 0, 0);
  const body = [
    'Contact: mailto:me@cristiangabriel.dev',
    `Expires: ${expires.toISOString().replace('.000Z', 'Z')}`,
    'Preferred-Languages: en, ro',
    'Canonical: https://cristiangabriel.dev/.well-known/security.txt',
    '',
  ].join('\n');
  fs.mkdirSync(path.join(DIST, '.well-known'), { recursive: true });
  fs.writeFileSync(path.join(DIST, '.well-known', 'security.txt'), body);
}

module.exports = { buildDist };
if (require.main === module) {
  buildDist();
  console.log('assembled dist/');
}
