/**
 * Readings → Vehicle, group B (Dec 21, 2026): each card says a thing once, the Definition groups sit one per line,
 * the Definition passage keeps to the reader's own case when their gaps are shown, and long section titles get
 * short chips in the pinned bar.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DEFINITION_MEANING } from '../../src/lib/report/tokens';
import { definitionMeaningForReader } from '../../src/lib/app/definitionMeaning';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const v = read('mobile/src/components/readings/VehicleReading.tsx');

test('no card repeats its header inside', () => {
  assert.match(v, /subtitle=\{firstSentence\(data\.authority\.mechanism\)\[0\]\}/);
  assert.match(v, /label="HOW IT WORKS" text=\{firstSentence\(data\.authority\.mechanism\)\[1\] \|\| null\}/);
  assert.doesNotMatch(v, /YOUR NATURAL ROLE/);
  assert.doesNotMatch(v, /label=\{c\.title\.toUpperCase\(\)\}/);
});

test('the Definition groups sit one per line', () => {
  assert.match(v, /g\.join\(' \+ '\)\)\.join\('\\n'\)/);
});

test('the Definition passage keeps to the reader\'s case when the gaps are shown', () => {
  const full = (DEFINITION_MEANING as Record<string, string>).Split!;
  const mine = definitionMeaningForReader(full, true)!;
  assert.doesNotMatch(mine, /Holy Grail|whole missing channel|Either way/);
  assert.match(mine, /^Two separate islands/);
  assert.match(mine, /Knowing the mechanism changes the experience/);
  assert.equal(definitionMeaningForReader(full, false), full);
  assert.doesNotMatch(full, /SIZE/);
});

test('long section titles get short chips', () => {
  assert.match(v, /title="Defined: your steady strengths" chip="Defined"/);
  assert.match(v, /title="Open: where you take in the world" chip="Open"/);
  assert.match(read('mobile/src/components/ReadingBlocks.tsx'), /register\(\{ id: title, title: chip \?\? title, ref \}\)/);
});
