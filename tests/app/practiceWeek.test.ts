/**
 * Practice, My week and History: the Seven-Day Experiment follows the MG Strategy (respond, then act)
 * and Emotional Authority, the Generator check-in drops "invited", "Mark done" is outlined until done,
 * History drops the "Open" tag and reads the look-again day as a local date, and the header line changes.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildPractice, experimentFor } from '../../src/lib/app/practice';
import { TYPE_EXPERIMENT } from '../../src/lib/report/tokens';

test('a Sacral Manifesting Generator gets "respond first, then act" and matching check-ins', () => {
  const e = buildPractice({ type: 'Manifesting Generator', authority: 'Sacral' }, {}).experiment;
  assert.match(e.premise, /^For seven days, practice the move your design is built on: respond first, then act\./);
  assert.match(e.premise, /A full yes or the absence of one\. When the yes is there, move, and skip the steps your gut says are unnecessary\.$/);
  assert.doesNotMatch(e.premise, /rather than initiating|—/);
  assert.deepEqual(e.checkins.map((c) => c.question), [
    'What is showing up today that I could respond to before I act?',
    'Where did I start something before I had a response to it?',
    'What felt genuinely lit up? What felt like effort against friction?',
  ]);
});

test('an Emotional MG or Generator is told to let the response settle across the wave', () => {
  const mg = experimentFor('Manifesting Generator', 'Emotional').premise;
  assert.match(mg, /notice your Sacral response, then give it time\. Let it settle across your emotional wave, and commit only when the answer still feels clear\./);
  assert.doesNotMatch(mg, /A full yes or the absence of one/);
  const gen = experimentFor('Generator', 'Emotional').premise;
  assert.match(gen, /Let it settle across your emotional wave before you say yes\.$/);
});

test('Generators keep "responding rather than initiating", without dashes or "invited"', () => {
  const e = experimentFor('Generator', 'Sacral');
  assert.match(e.premise, /responding rather than initiating/);
  assert.doesNotMatch(e.premise, /—/);
  assert.equal(e.checkins[0], 'Morning: What is showing up today that I could respond to?');
  assert.doesNotMatch(e.checkins.join(' '), /invited/);
});

test('other Types and the PDF text are unchanged', () => {
  for (const t of ['Projector', 'Manifestor', 'Reflector']) assert.deepEqual(experimentFor(t, null), TYPE_EXPERIMENT[t]);
  assert.match(TYPE_EXPERIMENT['Manifesting Generator']!.premise, /responding rather than initiating/);
});

test('phone: outlined Mark done, no Open tag, local look-again date, new header, fresh practice copy', () => {
  assert.match(readFileSync('mobile/src/components/practice/SevenDay.tsx', 'utf8'), /variant=\{done \? 'main' : 'ghost'\}/);
  const log = readFileSync('mobile/src/components/practice/DecisionLog.tsx', 'utf8');
  assert.doesNotMatch(log, /: 'Open'\}/);
  assert.match(log, /Look again on \{formatDay\(decision\.revisitOn\)\}/);
  assert.match(log, /new Date\(y, m - 1, d\)/);
  assert.match(readFileSync('mobile/src/app/(tabs)/practice.tsx', 'utf8'), /Live your design, daily\./);
  assert.match(readFileSync('mobile/src/lib/usePractice.ts', 'utf8'), /practice\|v6\|/);
});
