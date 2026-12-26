import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { countOf, lampTallyText, ribbonSummary, withPeriod } from '../../mobile/src/lib/copyText';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url).pathname, 'utf8');

test('copy helpers: periods, plurals and the lamp tally', () => {
  assert.equal(withPeriod('Career and public role'), 'Career and public role.');
  assert.equal(withPeriod('Done.'), 'Done.');
  assert.equal(countOf(1, 'day', 'days'), '1 day');
  // Arguments are Go, Pause, Slow counts; the sentence reads in lamp order.
  assert.equal(ribbonSummary(21, 17, 1), '21 Go, 1 Slow and 17 Pause days.');
  assert.equal(ribbonSummary(21, 1, 2), '21 Go, 2 Slow and 1 Pause day.');
  assert.equal(lampTallyText(['go', 'go', 'go']), 'All three lenses say Go.');
  assert.equal(lampTallyText(['pause', 'go', 'go']), 'Two lenses say Go, one says Pause.');
  assert.equal(lampTallyText(['slow', 'go']), 'One lens says Go, one says Slow.');
  assert.equal(lampTallyText([]), '');
});

test('no screen text points at a button ("under Show more")', () => {
  for (const p of ['mobile/src/app/(tabs)/timeline.tsx', 'mobile/src/components/practice/DecisionLog.tsx']) {
    assert.doesNotMatch(read(p), /under Show more/, p);
  }
});

test('Readings center cards drop the "(open)" and "(defined)" the heading already gives', () => {
  const s = read('mobile/src/components/readings/VehicleReading.tsx');
  assert.doesNotMatch(s, /\(open\)`|\(defined\)`/);
  assert.match(s, /srNote="Open\."/);
  assert.doesNotMatch(s, /'◀'|'▶'/, 'the text arrows render as blue emoji on iPhone');
});

test('the birth date starts empty on the welcome screen and in onboarding', () => {
  const welcome = read('mobile/src/app/welcome.tsx');
  assert.doesNotMatch(welcome, /new Date\(1990/);
  assert.match(welcome, /useState<Date \| null>\(null\)/);
  const onboarding = read('mobile/src/app/onboarding.tsx');
  assert.match(onboarding, /<BirthDateField/);
  assert.match(onboarding, /Please choose your birth date\./);
  assert.doesNotMatch(onboarding, /label="BACK"/);
});

test('pages fade under the status bar and the pinned bars stay inside the screen edges', () => {
  assert.match(read('mobile/src/components/Screen.tsx'), /<TopFade /);
  assert.match(read('mobile/src/components/TopFade.tsx'), /styles\.strip, \{ top \}, shown/, 'the fade sits under the clock, not behind it');
  // The Readings bar is now the pinned section chips (PinnedSections in ReadingBlocks).
  for (const p of ['mobile/src/components/TimelinePinBar.tsx', 'mobile/src/components/ReadingBlocks.tsx']) {
    const s = read(p);
    assert.doesNotMatch(s, /borderBottomLeftRadius/, p);
    assert.match(s, /<BarFade /, p);
  }
  assert.doesNotMatch(read('mobile/src/components/TimelinePinBar.tsx'), /▲/);
});
