/**
 * Detail sheets and Today, audit group B: less noise on Today. Plain transit titles with one chevron, a
 * retrograde mark of its own, the date said once, the sun above the title, and check-in shapes drawn.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { skyLook } from '../../mobile/src/lib/skyPhase';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const today = read('mobile/src/app/(tabs)/today.tsx');

test('transit titles in the Today list are plain words with one chevron, not a row of underlined terms', () => {
  const row = today.slice(today.indexOf('function TransitRow'), today.indexOf('export default function Today'));
  assert.doesNotMatch(row, /<Term /);
  assert.doesNotMatch(row, /Tap for the full meaning/);
  assert.match(row, /styles\.transitChevron/);
  assert.match(row, /Opens the full meaning/, 'VoiceOver still says what a tap does');
});

test('retrograde has its own mark in the sky tally, not the Slow hexagon', () => {
  const signal = read('mobile/src/components/TodaySignal.tsx');
  const tally = signal.slice(signal.indexOf('export function SkyTally'));
  assert.doesNotMatch(tally.slice(0, tally.indexOf('\n}\n')), /kind="caution"/);
  assert.match(tally, /℞/);
});

test('the date is said once: the title shows it and the middle button says Choose a day', () => {
  assert.doesNotMatch(today, /display="compact"/);
  assert.match(today, /'Choose a day'/);
  assert.match(today, /display="spinner"/);
});

test('by day the sun rides above the page title', () => {
  for (const hour of [7, 9, 12, 15, 17.5]) {
    const sun = skyLook(hour).sun;
    if (sun.opacity > 0.02) assert.ok(sun.y <= 80, `sun at ${hour}h sits at ${sun.y}`);
  }
});

test('the three check-in answers are drawn shapes of the same size', () => {
  const checkIn = read('mobile/src/components/DayCheckIn.tsx');
  assert.match(checkIn, /<FeelingMark /);
  assert.doesNotMatch(checkIn, /FEELING_GLYPH/);
  const mark = read('mobile/src/components/FeelingMark.tsx');
  assert.match(mark, /feeling === 'heavy'/);
});
