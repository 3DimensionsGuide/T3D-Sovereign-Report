/** One word per day: the Timeline's days and the Today screen read the same three lenses and can never disagree. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { countWords, signalOn, transitFeel } from '../../mobile/src/lib/daySignals';
import type { DailySignal, LampState } from '../../mobile/src/lib/triadTypes';

const read = (p: string) => readFileSync(p, 'utf8');
const sig = (overall: LampState): DailySignal => {
  const lamp = (state: LampState) => ({ state, reason: 'x' });
  return { overall: lamp(overall), vehicle: lamp('go'), road: lamp('pause'), stoplight: lamp('go') };
};

test('the live day shows what Today shows, and the other days what the server read', () => {
  const data = { daySignals: [{ date: '2026-12-29', signal: sig('go') }, { date: '2026-12-30', signal: sig('slow') }] };
  assert.equal(signalOn(data, '2026-12-29', '2026-12-29', sig('pause'))!.overall.state, 'pause');
  assert.equal(signalOn(data, '2026-12-29', '2026-12-29', null)!.overall.state, 'go');
  assert.equal(signalOn(data, '2026-12-30', '2026-12-29', sig('pause'))!.overall.state, 'slow');
  assert.equal(signalOn({}, '2026-12-30', '2026-12-29', null), null, 'an old saved copy shows no mark, never a wrong one');
  assert.deepEqual(countWords([sig('go'), sig('go'), sig('slow'), null, sig('pause')]), { go: 2, slow: 1, pause: 1 });
});

test('only a day says Go, Slow or Pause; a transit in the day card says how it feels', () => {
  assert.equal(transitFeel({ kind: 'transit', nature: 'flow' }), 'easy');
  assert.equal(transitFeel({ kind: 'transit', nature: 'friction' }), 'friction');
  assert.equal(transitFeel({ kind: 'return', nature: 'neutral' }), 'neutral');
  for (const kind of ['gate', 'lunation', 'eclipse', 'station', 'ingress'] as const) assert.equal(transitFeel({ kind, nature: 'neutral' }), null);
  const card = read('mobile/src/components/DayDetail.tsx');
  assert.doesNotMatch(card, /TIMING_LABEL/);
  assert.match(card, /leadLamp\(signal\)\.reason/, 'the lens quoted is the one Today quotes');
  assert.doesNotMatch(card, /Nothing close to your chart/, 'a slow transit can still be near on a day when none is exact');
});

test('the strip never makes a word of its own out of the sky', () => {
  const ribbon = read('mobile/src/components/SignalRibbon.tsx');
  assert.doesNotMatch(ribbon, /nature|TIMING_LABEL|eventSignal|daySignal\(/);
  assert.match(ribbon, /signalOn\(data, p\.date, today, live\)/);
  assert.match(ribbon, /\$\{word \? `\$\{WORD\[word\]\}\. ` : ''\}Personal Day/, 'the word is spoken, not only drawn');
  const hook = read('mobile/src/lib/useTimeline.ts');
  assert.match(hook, /isCurrent: \(t\) => t\.daySignals !== undefined/, 'a copy without the words is replaced as soon as the server has them');
});

test('both routes read a day in the same place', () => {
  assert.match(read('src/app/api/app/triad-today/route.ts'), /triadAt\(/);
  assert.match(read('src/app/api/app/timeline/route.ts'), /signalsFor\(/);
  for (const r of ['triad-today', 'timeline']) assert.doesNotMatch(read(`src/app/api/app/${r}/route.ts`), /buildTriadToday|calculateDailySky\(/, r);
});
