import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rulerPassage } from '../../src/lib/app/stoplightReading';
import { CHART_RULER } from '../../src/lib/report/section5/astro-content';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const screen = read('mobile/src/components/readings/StoplightReading.tsx');
const compare = read('mobile/src/components/readings/StoplightCompare.tsx');
const server = read('src/lib/app/stoplightReading.ts');

test('tropical vs sidereal is explained once; the notes keep only what is new', () => {
  assert.match(server, /lensNote:\s*'Read in the tropical lens, with whole-sign houses\.'/);
  assert.match(server, /siderealNote:\s*'The same sky, read about 24° back\./);
  assert.doesNotMatch(server, /Tropical astrology \(the Western standard\)/);
});

test('the compare card says "different sign" once, in a plain line, with a quiet dot per row', async () => {
  const { compareSummary } = await import('../../mobile/src/lib/compareSummary');
  assert.equal(compareSummary(['Sun', 'Moon', 'Rising']), 'All three land in a different sign in sidereal.');
  assert.equal(compareSummary(['Moon']), 'Your Moon lands in a different sign in sidereal.');
  assert.equal(compareSummary(['Sun', 'Moon']), 'Your Sun and Moon land in a different sign in sidereal.');
  assert.equal(compareSummary([]), 'All three land in the same sign in sidereal.');
  assert.doesNotMatch(compare, />Different sign</);
  assert.doesNotMatch(compare, /Same sign/);
});

test('chart ruler card is titled by the Rising sign and its passage skips the restatement', () => {
  assert.match(screen, /'Rulers' : 'Ruler'\} of your \$\{risingSign\} Rising/);
  for (const [sign, r] of Object.entries(CHART_RULER)) {
    const out = rulerPassage(r.description);
    assert.doesNotMatch(out, /^Your chart is/, sign);
    assert.ok(out.length > 20, sign);
  }
});

test('Time Lord drops the middle quote block and neither timing card says Active now', () => {
  assert.doesNotMatch(screen, /IN THIS PERIOD/);
  assert.doesNotMatch(screen, /periodQuote/);
  assert.doesNotMatch(screen, /^\s*now\s*$/m);
});

test('pinned-bar chips use short names', () => {
  for (const c of ['Elements', 'Personal planets', 'Social planets', 'Outer planets', 'Lunar nodes']) {
    assert.match(screen, new RegExp(`chip="${c}"`));
  }
});
