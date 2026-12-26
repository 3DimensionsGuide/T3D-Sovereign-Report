/**
 * Practice, group C: each check says its piece once. The Stoplight keeps only the Sun line when today's
 * signal box is showing, the Road names the Personal Year's theme, and the Sacral check drops its repeat.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildPractice } from '../../src/lib/app/practice';
import { AUTHORITY_PROTOCOL } from '../../src/lib/report/tokens';

const MG = { type: 'Manifesting Generator', authority: 'Sacral' };
const ctx = { lifePath: 7, personalYear: 4, sunSign: 'Libra' };
const sig = { choice: 'red' as const, reason: 'x' };
const step = (p: ReturnType<typeof buildPractice>, k: string) => p.decide.steps.find((s) => s.key === k)!;

test('the Stoplight check keeps only the Sun line when today\'s signal shows', () => {
  assert.equal(step(buildPractice(MG, { ...ctx, todaySignal: sig }), 'stoplight').instruction,
    'Your Libra Sun shapes how you meet decisions by nature.');
});

test('the colour meanings come back when there is no signal box or no Sun sign', () => {
  assert.match(step(buildPractice(MG, ctx), 'stoplight').instruction, /^Your Libra Sun .*Green means conditions support movement\./);
  assert.match(step(buildPractice(MG, { ...ctx, sunSign: null, todaySignal: sig }), 'stoplight').instruction, /^Green means/);
  for (const p of [buildPractice(MG, ctx), buildPractice(MG, { ...ctx, todaySignal: sig })]) {
    assert.doesNotMatch(step(p, 'stoplight').instruction, /Personal Year/);
  }
});

test('the Road check names the Personal Year\'s theme instead of asking for it', () => {
  assert.equal(step(buildPractice(MG, ctx), 'road').instruction,
    'Your Life Path 7 has a direction, a kind of question your life keeps asking. Does this decision move toward that question or away from it? ' +
    'Your Personal Year 4 is a Year of Building and Foundation: discipline, structure and steady work are rewarded this year.');
  for (const py of [1, 2, 3, 5, 6, 7, 8, 9, 11, 22]) {
    const line = step(buildPractice(MG, { ...ctx, personalYear: py }), 'road').instruction;
    assert.match(line, new RegExp(`Your Personal Year ${py} is a `));
    assert.doesNotMatch(line, /, and /);
  }
});

test('the Sacral check says the feeling once; the report keeps its own wording', () => {
  const v = step(buildPractice(MG, ctx), 'vehicle');
  assert.equal(v.instruction, 'Before reasoning through the decision, notice your body\'s immediate response. Not a thought, a sensation.');
  assert.match(v.signal, /^Sacral yes: lift, warmth, pull\./);
  assert.match(AUTHORITY_PROTOCOL['Sacral']!.instruction, /A full, warm yes\./);
  const emo = step(buildPractice({ type: 'Generator', authority: 'Emotional' }, ctx), 'vehicle');
  assert.equal(emo.instruction, AUTHORITY_PROTOCOL['Emotional']!.instruction);
});
