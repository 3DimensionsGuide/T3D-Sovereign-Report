import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { buildPractice } from '../../src/lib/app/practice';
import { LAMP_WORD, VERDICT_LAMP, lampForChoice, spokenLamps, verdictFor, waitReason } from '../../mobile/src/lib/practiceLamps';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');

test('every answer lights one lamp, and nothing chosen lights none', () => {
  assert.equal(lampForChoice('vehicle', 'yes'), 'go');
  assert.equal(lampForChoice('vehicle', 'unclear'), 'slow');
  assert.equal(lampForChoice('vehicle', 'no'), 'pause');
  assert.equal(lampForChoice('road', 'toward'), 'go');
  assert.equal(lampForChoice('road', 'away'), 'pause');
  assert.equal(lampForChoice('stoplight', 'yellow'), 'slow');
  assert.equal(lampForChoice('stoplight', undefined), null);
  assert.equal(lampForChoice('stoplight', 'nope'), null);
});

test('every verdict maps to Go, Slow or Pause, and the words are the app\'s own', () => {
  assert.deepEqual(Object.keys(VERDICT_LAMP).sort(), ['careful', 'decline', 'proceed', 'reconsider', 'wait']);
  assert.equal(VERDICT_LAMP.proceed, 'go');
  assert.equal(VERDICT_LAMP.reconsider, 'slow');
  assert.equal(VERDICT_LAMP.wait, 'pause');
  assert.equal(VERDICT_LAMP.decline, 'pause');
  assert.deepEqual(LAMP_WORD, { go: 'Go', slow: 'Slow', pause: 'Pause' });
});

test('the verdict lamp agrees with the decision rule for the same answers', () => {
  assert.equal(VERDICT_LAMP[verdictFor('yes', 'toward', 'green')], 'go');
  assert.equal(VERDICT_LAMP[verdictFor('yes', 'away', 'green')], 'slow');
  assert.equal(VERDICT_LAMP[verdictFor('yes', 'toward', 'red')], 'pause');
  assert.equal(VERDICT_LAMP[verdictFor('no', 'toward', 'green')], 'pause');
});

test('a decision on hold says which check asked for it', () => {
  assert.equal(waitReason('yes', 'red'), 'timing');
  assert.equal(waitReason('unclear', 'green'), 'authority');
  assert.equal(waitReason('unclear', 'yellow'), 'authority');
  assert.equal(waitReason('unclear', 'red'), 'both');
  const { waitText, verdicts } = buildPractice({ type: 'Generator', authority: 'Sacral' }, {}).decide;
  assert.equal(waitText.timing, 'Your Authority gave a clear yes, but the timing is red. Waiting is part of the process, not a failure of it. Come back to it when the signal changes.');
  assert.match(waitText.authority, /^Your Authority is not clear yet\./);
  assert.doesNotMatch(waitText.authority, /red|signal/);
  assert.match(waitText.both, /not clear yet, and the timing is red/);
  // Apps from before this still read the general sentence, and so does this one if the reply is older.
  assert.match(verdicts.wait.text, /^Either your Authority/);
  assert.match(read('mobile/src/components/practice/DecideFlow.tsx'), /waitText\?\.\[waitReason\([^\]]+\] \?\? v\.text/);
  // A copy saved from an older server is fetched again, not kept for the rest of the day.
  assert.match(read('mobile/src/lib/usePractice.ts'), /isCurrent: \(value\) => value\.decide\.waitText !== undefined/);
  assert.match(read('mobile/src/lib/useCachedLoad.ts'), /< maxAgeMs && \(isCurrentRef\.current\?\.\(have\.value\) \?\? true\)/);
});

test('a screen reader hears each check and its lamp', () => {
  assert.equal(
    spokenLamps({ vehicle: 'go', road: 'slow', stoplight: null }),
    'The Stoplight: not answered. Your Road: Slow. Your Authority: Go.',
  );
});

test('Practice opens on the week, each view\'s own card says what it does, and a day closes with a moment', () => {
  const practice = read('mobile/src/app/(tabs)/practice.tsx');
  assert.match(practice, /useState<Mode>\('week'\)/);
  assert.match(practice, /value: 'week', label: 'My week'/);
  // No line under the tabs: it repeated the card below it in every view.
  assert.doesNotMatch(practice, /EXPLAIN/);
  const week = read('mobile/src/components/practice/SevenDay.tsx');
  assert.match(week, /Day \$\{day\} complete/);
  assert.match(week, /isReduceMotionEnabled/);
  const decide = read('mobile/src/components/practice/DecideFlow.tsx');
  // The numbered steps show the order, so no label says it again.
  assert.doesNotMatch(decide, /Three checks, in this order/);
  assert.match(read('mobile/src/components/practice/CheckLabels.tsx'), /`Step \$\{i \+ 1\}`/);
  assert.match(decide, /VERDICT_LAMP\[verdict\]/);
});
