import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { firstSentence } from '../../mobile/src/lib/copyText';
import { TYPE_EXPERIMENT } from '../../src/lib/report/tokens';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url).pathname, 'utf8');
const practice = read('mobile/src/app/(tabs)/practice.tsx');
const week = read('mobile/src/components/practice/SevenDay.tsx');

test('My week says each thing once: what the week is, and where the notes are kept', () => {
  const all = practice + week;
  assert.equal((all.match(/three short check-ins/gi) ?? []).length, 1, 'the check-ins line appears once');
  assert.equal((all.match(/on this phone/g) ?? []).length, 1, 'the privacy line appears once');
  assert.match(practice, /week: null,/);
});

test('the eyebrow fits on one line: the Type and the length, not a sentence', () => {
  assert.match(week, /\$\{data\.type\} · 7 days/);
  assert.doesNotMatch(week, /Seven-day experiment for your/);
});

test('every premise splits into the idea and the move, or stays whole', () => {
  for (const e of Object.values(TYPE_EXPERIMENT)) {
    const [idea, move] = firstSentence(e.premise);
    assert.ok(idea.endsWith('.'), idea);
    assert.equal(`${idea}${move ? ` ${move}` : ''}`, e.premise.trim());
  }
  assert.match(week, /<Text style=\{styles\.moveLabel\}>Each day<\/Text>/);
});
