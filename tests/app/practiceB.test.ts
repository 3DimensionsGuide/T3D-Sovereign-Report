/**
 * Practice, group B: the Stoplight check shows and pre-selects today's real signal, a clear yes with a
 * Slow elsewhere reads "Go carefully", and the breathing ring is big enough for its words.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { todayLight } from '../../src/lib/app/practiceSignal';
import { buildPractice } from '../../src/lib/app/practice';
import { VERDICT_LAMP, verdictFor } from '../../mobile/src/lib/practiceLamps';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');

const hit = (nature: 'flow' | 'friction' | 'neutral', peak: boolean) => ({
  transits: [{ transiting: 'mercury', natal: 'mercury', aspect: nature === 'friction' ? 'square' : 'sextile', nature, orb: 1, peak, applying: true }],
}) as unknown as Parameters<typeof todayLight>[0];

test('today\'s Stoplight uses the Today tab\'s lamp rule', () => {
  assert.deepEqual(todayLight({ transits: [] }), { choice: 'green', reason: 'The sky is quiet: no close contacts to your chart.' });
  assert.equal(todayLight(hit('flow', false)).choice, 'green');
  assert.equal(todayLight(hit('neutral', false)).choice, 'green');
  assert.equal(todayLight(hit('friction', false)).choice, 'yellow');
  assert.equal(todayLight(hit('friction', true)).choice, 'red');
  assert.match(todayLight(hit('flow', false)).reason, /^Mercury sextiles your Mercury: an easy current\.$/);
});

test('the practice reply carries today\'s signal, and null when there is none', () => {
  const v = { type: 'Manifesting Generator', authority: 'Sacral' };
  const ctx = { lifePath: 7, personalYear: 4, sunSign: 'Libra' };
  assert.equal(buildPractice(v, ctx).decide.todaySignal, null);
  const sig = { choice: 'yellow' as const, reason: 'x' };
  assert.deepEqual(buildPractice(v, { ...ctx, todaySignal: sig }).decide.todaySignal, sig);
  const route = read('src/app/api/app/practice/route.ts');
  assert.match(route, /todaySignal: readTodayLight\(results\?\.astrology\)/);
  assert.match(route, /calculateDailySky\(natal, new Date\(\)\)/);
});

test('a clear yes with any Slow reads "Go carefully" on a Slow lamp', () => {
  assert.equal(verdictFor('yes', 'unsure', 'green'), 'careful');
  assert.equal(verdictFor('yes', 'toward', 'yellow'), 'careful');
  assert.equal(verdictFor('yes', 'unsure', 'yellow'), 'careful');
  assert.equal(verdictFor('yes', 'toward', 'green'), 'proceed');
  assert.equal(verdictFor('yes', 'away', 'yellow'), 'reconsider');
  assert.equal(verdictFor('yes', 'unsure', 'red'), 'wait');
  assert.equal(VERDICT_LAMP.careful, 'slow');
  const p = buildPractice({ type: 'Generator', authority: 'Sacral' }, { lifePath: 7, personalYear: 4, sunSign: 'Libra' });
  assert.equal(p.decide.verdicts.careful.title, 'Go carefully');
  assert.match(p.decide.verdicts.careful.text, /still a yes/);
});

test('the Stoplight check shows today\'s Stoplight and pre-selects it without overriding a choice', () => {
  const flow = read('mobile/src/components/practice/DecideFlow.tsx');
  assert.match(read('mobile/src/lib/useDecide.ts'), /steps\[i\]\?\.key === 'stoplight' && today && !answers\.stoplight/);
  assert.match(flow, /Today’s Stoplight: \$\{LIGHT_WORD\[today\.choice\]\}/);
  assert.match(flow, /onPress=\{\(\) => goTo\(stepIndex \+ 1\)\}/);
  assert.match(read('mobile/src/lib/usePractice.ts'), /practice\|v[4-9]\|/);
});

test('the breathing ring is large enough for its words at its smallest', () => {
  const ring = read('mobile/src/components/practice/BreathRing.tsx');
  const size = Number(/const SIZE = (\d+);/.exec(ring)?.[1]);
  const min = Number(/outputRange: \[([\d.]+), 1\] \}\);\n\s*const opacity/.exec(ring)?.[1]);
  assert.ok(size * min >= 128, `smallest ring ${size * min}px`);
});
