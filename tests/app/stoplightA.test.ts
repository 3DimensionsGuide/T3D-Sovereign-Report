/**
 * Readings → Stoplight, group A (Dec 21, 2026): the personal-planets intro keeps to its three planets, every
 * house has one name, retrograde is a word, the modality badge is a count, and aspect themes are sentences.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PERSONAL_PLANETS_MECHANISM } from '../../src/lib/report/advanced/stoplight/stoplight-content';
import { personalPlanetsNote } from '../../src/lib/app/stoplightReading';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');

test('the personal-planets intro keeps to Mercury, Venus and Mars', () => {
  const t = personalPlanetsNote(PERSONAL_PLANETS_MECHANISM);
  assert.doesNotMatch(t, /five|Jupiter|Saturn/);
  assert.match(t, /All three move fast enough/);
  assert.match(t, /Mercury shapes how you think, Venus what you value and Mars how you act\. All three/);
});

test('the Sun\'s house uses the same name as the planet cards', () => {
  assert.match(read('src/lib/app/stoplightReading.ts'), /arenaName: HOUSE_NAMES\[house\] \?\? arena\.name/);
});

test('retrograde is a word and the modality badge is a count', () => {
  const m = read('mobile/src/components/readings/StoplightReading.tsx');
  assert.doesNotMatch(m, /' ℞'/);
  assert.match(m, /`\$\{subtitle\} · retrograde`/);
  assert.match(m, /badge=\{modalityCount\(data\.modality\.label, data\.tropical\)\}/);
  assert.doesNotMatch(m, /slice\(0, 3\)\.toUpperCase\(\)/);
});

test('aspect themes are sentences, not phrases glued with "and"', () => {
  const n = read('src/lib/app/natalExtras.ts');
  assert.match(n, /\$\{cap\(ROLE\[a\]\)\}, set against your \$\{ROLE\[b\]\}\./);
  assert.match(n, /Your \$\{ROLE\[a\]\} can pull against your \$\{ROLE\[b\]\}\./);
  assert.doesNotMatch(n, /const theme = `\$\{ROLE\[a\]\} and \$\{ROLE\[b\]\}`/);
});
