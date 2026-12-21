/**
 * Readings → Road, group A (Dec 21, 2026): Challenge squares are neutral grey (the current one gold), the mini
 * road draws Pinnacles round, every label, title and intro line curls its apostrophes, and the strip's title
 * sits at the top of its card.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');

test('Challenge squares on the road strip are grey, the current one gold', () => {
  const r = read('mobile/src/components/readings/RoadPath.tsx');
  assert.match(r, /stroke=\{c\.current \? colors\.gold : colors\.parchmentMuted\}/);
  assert.doesNotMatch(r, /#F0836B/);
});

test('the strip title sits above the drawing', () => {
  const r = read('mobile/src/components/readings/RoadPath.tsx');
  assert.ok(r.indexOf('Your life road</Text>') < r.indexOf('<Svg width'));
});

test('the mini road draws Pinnacles as round pills', () => {
  assert.match(read('mobile/src/components/MiniRoad.tsx'), /rx=\{road\.barHeight \/ 2\}/);
});

test('labels, titles and intro lines curl their apostrophes', () => {
  const b = read('mobile/src/components/ReadingBlocks.tsx');
  assert.match(b, /const sentence = \(text: string\): string => curlyQuotes\(/);
  assert.match(b, /readMoreSplit\(curlyQuotes\(text\)\)/);
  assert.match(b, /\{curlyQuotes\(title\)\}/);
});
