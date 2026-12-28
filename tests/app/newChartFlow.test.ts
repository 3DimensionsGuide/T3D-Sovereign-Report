/**
 * The new-chart flow, checked on a phone for the first time (Dec 20, 2026): welcome, first look, onboarding,
 * place check, calculating, reveal and the welcome card on Today.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { clockTime, curlyQuotes, zoneName } from '../../mobile/src/lib/copyText';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');

test('the glass lamp takes the place of the small sun on Today', () => {
  assert.match(read('mobile/src/components/Screen.tsx'), /isSky && sun \? <SkySun/);
  assert.match(read('mobile/src/app/(tabs)/today.tsx'), /<Screen room="sky" quietArt hero=\{<LampArt /);
  assert.match(read('mobile/src/components/RoomArt.tsx'), /mask=\{`url\(#\$\{id\}m\)`\}/);
});

test('clock times read "9:51 PM" with an ordinary space', () => {
  assert.equal(clockTime(new Date(1993, 8, 30, 21, 51), 'en-US'), '9:51 PM');
});

test('a birth time zone is named in words, not as its id', () => {
  const name = zoneName('America/Los_Angeles', new Date(1993, 8, 30));
  assert.doesNotMatch(name, /_/);
  assert.match(read('mobile/src/components/intro/PlaceSearch.tsx'), /\{zoneName\(p\.timezone\)\}/);
});

test('straight quotes become typographer\'s quotes', () => {
  assert.equal(curlyQuotes('calling it "discernment" when it\'s protection'), 'calling it \u201cdiscernment\u201d when it\u2019s protection');
});
