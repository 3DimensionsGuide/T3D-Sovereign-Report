/**
 * The planet sheet (tap a planet under "Where everything is now"), reviewed on a phone Dec 20, 2026:
 * nothing said twice, "the Sun" in sentences, the birth chart line under its own label, and the contact card
 * laid out like the Today list.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const sheet = readFileSync(new URL('../../mobile/src/components/PlanetSheet.tsx', import.meta.url), 'utf8');
const glossary = readFileSync(new URL('../../src/lib/app/glossary.ts', import.meta.url), 'utf8');

test('the sign section no longer repeats "the planet says what is happening"', () => {
  assert.doesNotMatch(sheet, /is working through \$\{mark\.sign\} today/);
});

test('how long a planet stays is said once, under "How long it stays"', () => {
  assert.match(sheet, /\.map\(withoutPace\)/);
  assert.match(sheet, /per sign/);
});

test('the Sun and the Moon take "the" in a sentence', () => {
  assert.match(sheet, /`the \$\{name\}`/);
  assert.match(sheet, /More about \$\{inSentence\(mark\.name\)\}`\}<\/More>/);
});

test('the birth chart line has its own label and reads "at" a degree', () => {
  assert.match(sheet, />In your birth chart</);
  assert.doesNotMatch(sheet, /Your birth chart: \$\{planet\.yours\}/);
  assert.match(glossary, /`at \$\{p\.formatted\}`/);
  assert.match(glossary, /to your \$\{PLANET_NAME\[top\.other\]/);
});

test('contact cards: one gold chevron, no "tap for the full meaning"', () => {
  assert.doesNotMatch(sheet, /tap for the full meaning/);
  assert.match(sheet, /styles\.chevron/);
});

test('the planet glossary uses American spelling', () => {
  assert.doesNotMatch(glossary, /\bcentre\b|\bcolours?\b|\bcoloured\b|\bCentres\b/);
});
