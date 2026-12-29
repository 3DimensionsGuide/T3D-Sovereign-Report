/** My Chart's Road: a whole life on one road. Today stands in the right place at every age, and no words ever collide. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readAsk } from '../../mobile/src/lib/chartLinks';
import {
  agesOf, ahead, band, chapterCount, columnLine, edges, hereOn, hereWords, LIFE_BOTTOM, LIFE_TOP, milestone, numeral, stretch,
} from '../../mobile/src/lib/lifeRoad';
import type { PhaseCard } from '../../mobile/src/lib/numerologyTypes';
import { dayAt, roadHalfWidth, roadMiddle } from '../../mobile/src/lib/roadHero';

const read = (p: string) => readFileSync(`mobile/src/${p}`, 'utf8');
const panel = read('components/RoadPanel.tsx');
const chart = read('app/(tabs)/chart.tsx');

/** The four chapters of someone born on this day, as the server sends them: the first ends at 36 less the Life Path. */
function life(born: string, first: number, today: string): PhaseCard[] {
  const at = (age: number) => `${Number(born.slice(0, 4)) + age}${born.slice(4)}`;
  const starts = [0, first, first + 9, first + 18];
  return starts.map((a, i) => {
    const end = i < 3 ? starts[i + 1]! : null;
    return {
      label: `Chapter ${i + 1}`, number: i + 1, startAge: a, endAge: end, startsOn: at(a), endsOn: end === null ? null : at(end),
      current: today >= at(a) && (end === null || today < at(end)),
    };
  });
}

test('at every age, today stands inside its own chapter and moves only forward', () => {
  for (const first of [27, 31, 35]) {
    let before = Infinity;
    for (let age = 0; age <= 96; age += 1) {
      const today = `${1992 + age}-10-02`;
      const chapters = life('1992-04-16', first, today);
      const here = hereOn(chapters, today)!;
      assert.equal(here.age, age);
      const b = band(here.chapter);
      assert.ok(here.y > b.top && here.y < b.top + b.height, `age ${age}`);
      assert.ok(here.y <= before + 0.001, `age ${age} went back`);
      before = here.y;
    }
  }
});

test('the day before a birthday is still the old age, and the day itself is the new one', () => {
  assert.equal(hereOn(life('1992-04-16', 31, '2026-04-15'), '2026-04-15')!.age, 33);
  assert.equal(hereOn(life('1992-04-16', 31, '2026-04-16'), '2026-04-16')!.age, 34);
});

test('"You are here" never lands on an age, on a number, or off the picture', () => {
  for (const first of [27, 30, 33, 35]) {
    for (let age = 0; age <= 96; age += 1) {
      const today = `${1992 + age}-10-02`;
      const here = hereOn(life('1992-04-16', first, today), today)!;
      const w = hereWords(here, 4);
      const [x0, x1] = w.align === 'right' ? [w.x - 92, w.x] : w.align === 'left' ? [w.x, w.x + 92] : [w.x - 46, w.x + 46];
      const [y0, y1] = [w.y - 19, w.y + 18];
      assert.ok(x0 >= 0 && x1 <= 390 && y0 > LIFE_TOP && y1 < LIFE_BOTTOM - 40, `age ${age}: ${x0}, ${y0}`);
      for (let i = 1; i < 4; i += 1) {
        const m = milestone(i);
        const [a, b] = m.side === 'right' ? [m.x, m.x + 50] : [m.x - 50, m.x];
        assert.ok(b <= x0 || a >= x1 || m.y + 8 <= y0 || m.y - 8 >= y1, `age ${age} with the age at chapter ${i}`);
      }
      for (let i = 0; i < 4; i += 1) {
        const n = numeral(i);
        const half = n.size * 0.52;
        assert.ok(n.x - half >= x1 || n.x + half <= x0 || n.y + n.size * 0.36 <= y0 || n.y - n.size * 0.36 >= y1, `age ${age} with number ${i}`);
      }
    }
  }
});

test('each number is painted on its own stretch, and never smaller than the serif may be', () => {
  for (let i = 0; i < 4; i += 1) {
    const n = numeral(i);
    const b = band(i);
    assert.ok(n.size >= 24 && n.y > b.top && n.y < b.top + b.height);
    const day = dayAt(n.y);
    assert.ok(Math.abs(n.x - roadMiddle(day)) < roadHalfWidth(day), 'on the road');
    if (i) assert.ok(n.size < numeral(i - 1).size, 'it shrinks as the road does');
    assert.ok(b.height >= 60, 'large enough to touch');
    for (const d of [stretch(i), ...edges(i), milestone(i).path]) assert.doesNotMatch(d, /NaN|Infinity/);
  }
  assert.ok(ahead(400).length > 10);
});

test('ages and letters are written as a person would say them', () => {
  assert.equal(agesOf({ startAge: 31, endAge: 40 }), 'Ages 31 to 40');
  assert.equal(agesOf({ startAge: 49, endAge: null }), 'Age 49 and on');
  assert.equal(columnLine({ number: 1, letters: ['A', 'A', 'A', 'S'], count: 4 }), 'Four letters of your name carry the 1: A, A, A and S.');
  assert.equal(columnLine({ number: 3, letters: ['L'], count: 1 }), 'One letter of your name carries the 3: L.');
  assert.equal(columnLine({ number: 6, letters: [], count: 0 }), 'No letter of your name carries the 6.');
  assert.equal(chapterCount(life('1992-04-16', 31, '2026-01-01')), 4);
});

test('all three lenses have their own drawing on My Chart, and each reading links to it', () => {
  for (const v of ['wheel', 'bodygraph', 'road']) assert.match(chart, new RegExp(`value: '${v}', label:`));
  assert.match(chart, /<RoadPanel /);
  assert.deepEqual(readAsk({ view: 'road', t: '7' }), { t: '7', view: 'road' });
  assert.match(read('components/readings/NumerologyReading.tsx'), /to="\/chart" params=\{\{ view: 'road' \}\}/);
});

test('nothing on the Road is said by color or picture alone', () => {
  assert.match(panel, /accessibilityLabel=\{label\}/);
  assert.match(panel, /You are here\./);
  assert.match(panel, /a Karmic Lesson/);
  assert.match(panel, /your Hidden Passion/);
  assert.match(panel, /accessibilityState=\{\{ selected: i === chosen \}\}/);
  // With Reduce Motion the light is already at today.
  assert.match(panel, /useSharedValue\(reduce \? 1 : 0\)/);
  assert.doesNotMatch(panel, /useFrameCallback|runOnJS|useAnimatedSensor|exiting=/);
});

test('the Pinnacle number and the Challenge number are each named beside their own mark', () => {
  assert.match(panel, />Pinnacle number \{pin\.number\}</);
  assert.match(panel, />Challenge number \{challenge\.number\}</);
  assert.ok(panel.indexOf('Pinnacle number {pin.number}') < panel.indexOf('Challenge number {challenge.number}'));
  assert.match(panel, /Each number is a Pinnacle\./);
  assert.match(panel, /accessibilityLabel="More about Pinnacles"/);
  assert.match(panel, /accessibilityLabel="More about Challenges"/);
  // Round and square, as in the reading, so the two are never told apart by color alone.
  assert.match(panel, /round: \{ borderRadius: 24/);
  assert.match(panel, /square: \{ borderRadius: 10/);
});
