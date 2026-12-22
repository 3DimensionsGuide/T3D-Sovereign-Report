/**
 * Readings → Road, group C (Dec 21, 2026): Pinnacle themes in sentence case, the main Challenge explained, one
 * date format for every period, no number repeated in a title beside its badge, and the "Right now" card not
 * opening with "Right now".
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const n = read('mobile/src/components/readings/NumerologyReading.tsx');
const fn = (name: string) => {
  const m = new RegExp(`export function ${name}\\(\\w+: string\\): string \\{([^]*?)\\n\\}`).exec(n)!;
  const arg = new RegExp(`export function ${name}\\((\\w+)`).exec(n)![1]!;
  return new Function(arg, m[1]!.replace(/\(_m, c: string\)/, '(_m, c)')) as (t: string) => string;
};

test('Pinnacle themes, the main Challenge and the interplay read plainly', () => {
  assert.equal(fn('sentenceCaseTheme')('Building and Foundation'), 'Building and foundation');
  assert.equal(fn('challengeTitle')('Third Challenge (Main)'), 'Third Challenge, your main one');
  assert.equal(fn('challengeTitle')('First Challenge'), 'First Challenge');
  assert.equal(fn('interplayText')('Right now, your Pinnacle (7) and Challenge (1) are pulling'), 'Your Pinnacle (7) and Challenge (1) are pulling');
});

test('every period reads Age(s) first, then dates', () => {
  assert.match(n, /`Age \$\{c\.startAge\} onward · from \$\{shortDate\(c\.startsOn\)\}`/);
  assert.match(read('mobile/src/components/readings/RoadPath.tsx'), /\{agesLabel\(p\)\}/);
});

test('no number is repeated in a title beside its badge', () => {
  assert.match(n, /title="Hidden Passion" srNote=/);
  assert.match(n, /title="Karmic Lesson" srNote=\{`Missing \$\{k\.number\}\.`\}/);
});
