import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url).pathname, 'utf8');
const chart = read('mobile/src/app/(tabs)/chart.tsx');
const card = read('mobile/src/components/TriadCard.tsx');

test('each fact is shown once: the portrait has the headline, the cards have the rest, and the map is gone', () => {
  assert.match(chart, /<TriadPortrait /);
  assert.doesNotMatch(chart, /<TriadMap /);
  // The portrait shows Type, Profile, Life Path and Destiny, so the cards do not repeat them.
  assert.doesNotMatch(chart, /label: 'Type'|label: 'Profile'|label: 'Life Path'|label: 'Destiny'/);
});

test('the birth line is written as a date, not 1993-09-30 · 09:51', () => {
  assert.match(chart, /export function birthLine/);
  assert.match(chart, /month: 'long', day: 'numeric', year: 'numeric'/);
  assert.doesNotMatch(chart, /\{profile\.birthDate\} ·/);
});

test('each row has one underline, on the value', () => {
  assert.match(card, /<Text style=\{styles\.rowLabel\}>\{row\.label\}<\/Text>/);
  assert.doesNotMatch(card, /<Term id=\{row\.labelId\}>\{row\.label\}<\/Term>/);
});

test('notes live in their own card, drawings say what they are, and the Sigil buttons share the width', () => {
  assert.match(chart, /notes=\{\['Tropical leads here/);
  assert.match(chart, /drawingCaption="Pinnacles"/);
  assert.match(chart, /<View style=\{styles\.half\}>/);
});
