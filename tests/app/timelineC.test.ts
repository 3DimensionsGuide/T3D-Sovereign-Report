import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const screen = read('mobile/src/app/(tabs)/timeline.tsx');

test('houses read one way on the Timeline and Year ahead', () => {
  assert.match(screen, /\{houseLine\(p\.house\)\}, in \{p\.sign\}\. Active from/);
  assert.match(read('mobile/src/app/year.tsx'), /\$\{houseLine\(y\.topic\.house\)\}, in \$\{y\.topic\.sign\}/);
  assert.doesNotMatch(screen, /is activated from/);
});

test('slow transits use the event list verbs', () => {
  assert.match(screen, /aspectVerb\(s\.aspect\)/);
  const sky = read('mobile/src/lib/skyText.ts');
  for (const v of ["conjunction: 'meets'", "sextile: 'sextiles'", "square: 'squares'", "trine: 'trines'", "opposition: 'opposes'"]) assert.ok(sky.includes(v), v);
});

test('the slow transit signal is a coloured tag, not a bare word opening the line', () => {
  const spine = read('mobile/src/components/TimeSpine.tsx');
  assert.doesNotMatch(spine, /\{TIMING_LABEL\[s\.nature\]\}\. \{s\.meta\}/);
  assert.match(spine, /<Text style=\{\[styles\.tagWord, \{ color \}\]\}>\{TIMING_LABEL\[s\.nature\]\}<\/Text> · \{s\.meta\}/);
});

test('the 60-day summary explains quiet days and the diamond', () => {
  assert.match(read('mobile/src/components/SignalRibbon.tsx'), /The rest are quiet; <Text style=\{\{ color: colors\.vehicle \}\}>◆<\/Text> marks one with a gate change\./);
});

test('cycle themes are sentence case, channels stay on one line, and today is named', () => {
  assert.match(screen, /sentenceCase\(p\.theme\)/);
  assert.match(screen, /\\u2060–\\u2060/);
  assert.match(screen, /`Today · \$\{longDate\(day\)\}`/);
  assert.match(screen, /day === localKey\(new Date\(\)\) && styles\.nodeFirst/);
});
