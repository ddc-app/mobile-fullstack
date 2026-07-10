/**
 * Post-processes the `expo export -p web` output in dist/ for static hosts:
 *  - Renames dynamic-route files ("mentor/[id].html" -> "mentor/_id_.html")
 *    because square brackets in paths are unreliable in host rewrite rules.
 *    vercel.json rewrites point at the renamed files.
 *  - Copies "+not-found.html" to "404.html" so hosts serve it for misses.
 */
const fs = require('fs');
const path = require('path');

const dist = path.join(__dirname, '..', 'dist');

if (!fs.existsSync(dist)) {
  console.error('dist/ not found — run `npx expo export -p web` first.');
  process.exit(1);
}

const renamed = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (entry.name.includes('[') && entry.name.endsWith('.html')) {
      const safe = entry.name.replace(/\[([^\]]+)\]/g, '_$1_');
      fs.copyFileSync(full, path.join(dir, safe));
      renamed.push(`${path.relative(dist, full)} -> ${safe}`);
    }
  }
}

walk(dist);

const notFound = path.join(dist, '+not-found.html');
if (fs.existsSync(notFound)) {
  fs.copyFileSync(notFound, path.join(dist, '404.html'));
  renamed.push('+not-found.html -> 404.html');
}

console.log(`post-export-web: ${renamed.length} file(s) processed`);
for (const r of renamed) console.log('  ' + r);
