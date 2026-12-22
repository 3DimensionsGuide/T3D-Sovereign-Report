import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { personalNumber } from '../../mobile/src/lib/copyText';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url).pathname, 'utf8');
const timeline = read('mobile/src/app/(tabs)/timeline.tsx');

test('Timeline reads in order: ribbon, lens row, slow transits, your year, then the days', () => {
  const at = (needle: string) => {
    const i = timeline.indexOf(needle);
    assert.ok(i > 0, `missing ${needle}`);
    return i;
  };
  const order = [
    at('<SignalRibbon '),
    at('options={LENS_OPTIONS}'),
    at('<Panel label="Slow transits in effect"'),
    at("<YearCard data={data} />"),
    at("onLayout={onSectionLayout('now', false)}"),
  ];
  assert.deepEqual([...order].sort((a, b) => a - b), order);
});

test('each day is one card, its events are rows, and a tag the title already says is not repeated', () => {
  assert.match(timeline, /<View style=\{styles\.dayCard\}>/);
  assert.match(timeline, /export function contactNote/);
  assert.match(timeline, /const contact = e\.kind === 'gate' \? contactNote\(e\.contact, e\.channel\) : null;/);
});

test('"Your year" has one call to action', () => {
  const year = timeline.slice(timeline.indexOf('function YearCard'), timeline.indexOf('function cycleUntil'));
  assert.equal((year.match(/<GoldButton /g) ?? []).length, 1);
  assert.doesNotMatch(year, /<Disclosure /);
});

test('Personal Days are written one way: 11 is "11/2", never "PD 11"', () => {
  assert.equal(personalNumber(11), '11/2');
  assert.equal(personalNumber(8), '8');
  assert.doesNotMatch(read('mobile/src/components/SignalRibbon.tsx'), />PD \{/);
});

test('keywords are a plain line, not outlined pills that look like buttons', () => {
  for (const f of ['mobile/src/components/RoadToday.tsx', 'mobile/src/components/DayNumerologyCard.tsx']) {
    const s = read(f);
    assert.doesNotMatch(s, /styles\.chip\b/, f);
    assert.match(s, /keyThemes\.join\(' · '\)/, f);
  }
});
