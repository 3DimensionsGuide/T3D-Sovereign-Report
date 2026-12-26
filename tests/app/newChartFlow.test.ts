/**
 * The new-chart flow, checked on a phone for the first time (Dec 20, 2026): welcome, first look, onboarding,
 * place check, calculating, reveal and the welcome card on Today.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { clockTime, curlyQuotes, zoneName } from '../../mobile/src/lib/copyText';
import { firstRunLine, type RevealChart } from '../../mobile/src/lib/reveal';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');

test('the glass lamp takes the place of the small sun on Today', () => {
  assert.match(read('mobile/src/components/Screen.tsx'), /isSky && sun \? <SkySun/);
  assert.match(read('mobile/src/app/(tabs)/today.tsx'), /<Screen room="sky" quietArt hero=\{<LampArt /);
  assert.match(read('mobile/src/components/RoomArt.tsx'), /mask=\{`url\(#\$\{id\}m\)`\}/);
});

test('first-look bullets hang: the text lines up after the diamond', () => {
  const welcome = read('mobile/src/app/welcome.tsx');
  assert.match(welcome, /styles\.bulletMark/);
  assert.doesNotMatch(welcome, /◇  \{line\}/);
});

test('the birth-time switch label has no fixed line height', () => {
  assert.match(read('mobile/src/app/onboarding.tsx'), /switchLabel: \{ flex: 1 \}/);
});

test('once the chart is ready, the three lens lines are in the past tense', () => {
  const calc = read('mobile/src/components/CalculatingView.tsx');
  assert.match(calc, /done \? s\.doneLine : s\.line/);
  assert.match(calc, /Placed the sky at the moment you were born/);
});

test('clock times read "9:51 PM" with an ordinary space', () => {
  assert.equal(clockTime(new Date(1993, 8, 30, 21, 51), 'en-US'), '9:51 PM');
});

test('a birth time zone is named in words, not as its id', () => {
  const name = zoneName('America/Los_Angeles', new Date(1993, 8, 30));
  assert.doesNotMatch(name, /_/);
  assert.match(read('mobile/src/app/onboarding.tsx'), /\{zoneName\(c\.timezone\)\}/);
});

test('straight quotes become typographer\'s quotes', () => {
  assert.equal(curlyQuotes('calling it "discernment" when it\'s protection'), 'calling it \u201cdiscernment\u201d when it\u2019s protection');
});

test('the welcome card greets by name and capitalises Strategy and Authority', () => {
  const chart = { humanDesign: { type: 'Manifesting Generator', authority: 'Sacral', strategy: 'Wait to respond, then inform' } } as unknown as RevealChart;
  assert.equal(firstRunLine(chart), 'You are a Manifesting Generator. Your Strategy: Wait to respond, then inform. Your Authority: Sacral.');
  assert.match(read('mobile/src/components/FirstRunCard.tsx'), /`Welcome, \$\{firstName\}`/);
});
