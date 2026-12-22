import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const screen = read('mobile/src/app/(tabs)/timeline.tsx');

test('the pinned bar keeps one height, with or without Jump to today', () => {
  const bar = read('mobile/src/components/TimelinePinBar.tsx');
  assert.match(bar, /text: \{ flex: 1, gap: 1, minHeight: TOUCH, justifyContent: 'center' \}/);
  assert.match(bar, /lineHeight: 22/);
  assert.match(bar, /lineHeight: 18/);
});

test('each Moon phase has its own glyph', async () => {
  const { lunationGlyph } = await import('../../mobile/src/lib/timelineText');
  assert.equal(lunationGlyph('New Moon'), '●');
  assert.equal(lunationGlyph('First Quarter Moon'), '☽');
  assert.equal(lunationGlyph('Full Moon'), '○');
  assert.equal(lunationGlyph('Third Quarter Moon'), '☾');
});

test('long slow transits carry years, and only exact passes still ahead are listed', async () => {
  const { datedNear, seasonReach } = await import('../../mobile/src/lib/timelineText');
  const now = new Date(2026, 11, 21, 12);
  assert.equal(datedNear('2027-02-03', now), new Date(2027, 1, 3).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }));
  assert.match(datedNear('2028-03-08', now), /2028/);
  assert.match(datedNear('2025-12-05', now), /2025/);
  const passes = ['2026-03-19T12:00:00Z', '2026-06-29T12:00:00Z', '2027-01-21T12:00:00Z', '2027-09-18T12:00:00Z'];
  const out = seasonReach(passes, { orb: 1, at: '2026-12-01T12:00:00Z' }, now);
  assert.match(out, /^Next exact /);
  assert.doesNotMatch(out, /Mar 19|Jun 29/);
  assert.match(out, /Sep 18, 2027/);
  assert.match(seasonReach(['2026-10-31T12:00:00Z'], { orb: 1, at: '2026-10-31T12:00:00Z' }, now), /^Was exact Oct 31/);
  assert.match(seasonReach([], { orb: 0.4, at: '2026-12-11T12:00:00Z' }, now), /^Closest 0\.4° on Dec 11/);
});

test('year ahead words: "above", and "The Sun is your Lord of the Year, so its themes"', () => {
  const y = read('src/lib/app/yearAhead.ts');
  assert.match(y, /topic and pace above to set the tone/);
  assert.match(y, /lord === 'Sun' \|\| lord === 'Moon' \? `the \$\{lord\}`/);
  assert.match(y, /so its themes/);
});

test('the lens filter sizes each choice to its label', () => {
  assert.match(screen, /compact\s+fitLabels/);
  assert.match(read('mobile/src/components/Segmented.tsx'), /fit: \{ flexGrow: 1, flexShrink: 1, flexBasis: 'auto' \}/);
});
