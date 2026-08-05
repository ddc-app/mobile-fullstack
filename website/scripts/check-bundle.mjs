/**
 * Tripwire: the exam answer key must never ship to the client.
 *
 * The authored bank (src/lib/assessment.ts) uses the options[0]-is-correct
 * convention, so ANY bank content in the production bundle is a leaked answer
 * key — the server owns the draw, the shuffle, and the scoring. The bank is
 * currently tree-shaken out because nothing in the app imports it (only the
 * backend's seed-dump script does); this check makes that mechanical instead
 * of something we grep for by hand after risky changes.
 *
 * Sentinels are content strings (identifiers get minified; string literals
 * don't). Run after `vite build`; exits non-zero on any hit.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist/assets', import.meta.url));
const SENTINELS = [
  'ASSESSMENT_BANK',
  // First question of module 1 and a mid-bank prompt — stable bank content.
  'Which career diagnoses disease by examining tissue and lab samples under a microscope?',
  'A diagnostic sonographer primarily works with:',
];

let failed = false;
for (const file of readdirSync(DIST).filter((f) => f.endsWith('.js'))) {
  const text = readFileSync(join(DIST, file), 'utf8');
  for (const s of SENTINELS) {
    if (text.includes(s)) {
      console.error(`ANSWER KEY LEAK: bundle ${file} contains ${JSON.stringify(s.slice(0, 60))}`);
      failed = true;
    }
  }
}
if (failed) {
  console.error('The assessment bank is in the client bundle. Find the import chain and cut it.');
  process.exit(1);
}
console.log('bundle check: assessment bank absent ✓');
