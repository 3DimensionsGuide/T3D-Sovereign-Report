/** The night road on the Timeline: trails end on their real dates, stay in their lanes, and labels never collide. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import {
  chosenTrail, daysBetween, MAX_TRAILS, monthLabels, monthMarks, ribbon, ROAD_CARD_TOP, ROAD_WIDTH, roadHalfWidth, roadPoint, roadY, tipLabels, trailBox, trailsFor,
} from '../../mobile/src/lib/roadHero';
import type { ActiveSeason } from '../../mobile/src/lib/timelineTypes';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const TODAY = '2026-12-26';
const season = (nature: ActiveSeason['nature'], windowEnd: string): ActiveSeason => ({
  body: 'saturn', natal: 'sun', aspect: 'opposition', nature, orb: 1, windowStart: '2026-10-14', windowEnd,
  exactAt: [], closest: { at: '2026-12-11', orb: 0.4 }, lord: false,
});
const REAL = [
  season('friction', '2027-02-03'), season('friction', '2027-01-22'), season('friction', '2027-02-03'),
  season('flow', '2026-12-31'), season('flow', '2029-03-08'),
];

test('a trail ends exactly on the day its transit ends', () => {
  const t = trailsFor(REAL, TODAY);
  const jan22 = t.find((x) => x.index === 1)!;
  assert.equal(jan22.end, 27);
  assert.deepEqual(jan22.tip, roadPoint(27, jan22.across));
  assert.equal(jan22.label, 'Jan 22');
});

test('Pause keeps left, Go keeps right, and every lane is inside the road', () => {
  const t = trailsFor(REAL, TODAY);
  const pause = t.filter((x) => x.nature === 'friction').map((x) => x.across);
  const go = t.filter((x) => x.nature === 'flow').map((x) => x.across);
  assert.ok(Math.max(...pause) < Math.min(...go));
  assert.ok(t.every((x) => Math.abs(x.across) < 0.9));
  assert.equal(new Set(t.map((x) => x.across)).size, t.length);
});

test('a transit past the 60 days runs over the horizon and shows its year', () => {
  const far = trailsFor(REAL, TODAY).find((x) => x.index === 4)!;
  assert.equal(far.beyond, true);
  assert.equal(far.label, 'Mar 8, 2029');
});

test('a finished transit is not drawn, one ending today is, and at most five are shown', () => {
  assert.equal(trailsFor([season('flow', '2026-12-25')], TODAY).length, 0);
  assert.equal(trailsFor([season('flow', TODAY)], TODAY)[0]!.end, 0);
  assert.equal(trailsFor(Array.from({ length: 9 }, () => REAL[0]!), TODAY).length, MAX_TRAILS);
  assert.deepEqual(trailsFor([], TODAY), []);
  assert.equal(trailsFor([REAL[0]!], TODAY)[0]!.across, 0);
});

test('labels never overlap, stay on the page and above the card, and the chosen one is always there', () => {
  const sets = [REAL, Array.from({ length: 5 }, () => REAL[0]!), [season('flow', TODAY), season('flow', '2026-12-28')], REAL.slice(0, 2)];
  for (const s of sets) {
    const t = trailsFor(s, TODAY);
    for (const pick of t) {
      const labels = tipLabels(t, pick.index);
      assert.ok(labels.some((l) => l.index === pick.index));
      for (const a of labels) {
        const half = (a.text.length * 7 + 8) / 2;
        assert.ok(a.x - half >= 0 && a.x + half <= ROAD_WIDTH && a.y < ROAD_CARD_TOP - 17);
        for (const b of labels) {
          if (a !== b) assert.ok(Math.abs(a.y - b.y) >= 18 || Math.abs(a.x - b.x) >= half);
        }
      }
    }
  }
});

test('the road gets narrower and higher with time, and paths hold real numbers', () => {
  for (let d = 0; d < 60; d += 1) {
    assert.ok(roadY(d + 1) < roadY(d));
    assert.ok(roadHalfWidth(d + 1) < roadHalfWidth(d));
  }
  for (const end of [0.5, 5, 60, 900]) assert.doesNotMatch(ribbon(0.7, 0.2, end), /NaN|Infinity/);
});

test('months are marked on their first day, across a year end and daylight saving', () => {
  assert.deepEqual(monthMarks(TODAY), [{ day: 6, label: 'Jan' }, { day: 37, label: 'Feb' }]);
  assert.equal(monthMarks('2026-12-31')[0]!.label, 'Feb', 'a month one step away is not crammed at the bottom');
  assert.equal(daysBetween('2027-03-10', '2027-03-20'), 10);
});

test('a month name stands beside the road, where no trail can cover it', () => {
  let shown = 0;
  for (let k = 0; k < 365; k += 1) {
    const today = new Date(Date.UTC(2027, 0, 1 + k)).toISOString().slice(0, 10);
    for (const m of monthLabels(monthMarks(today), [])) {
      shown += 1;
      const right = m.x + m.text.length * 7;
      assert.ok(m.x >= 12 && right <= ROAD_WIDTH - 4, `${today} ${m.text} is on the picture`);
      for (let d = 0; d <= 60; d += 0.5) {
        if (roadY(d) < m.y || roadY(d) > m.y + 16) continue;
        assert.ok(right <= roadPoint(d, -1).x || m.x >= roadPoint(d, 1).x, `${today} ${m.text} is off the road`);
      }
    }
  }
  assert.ok(shown > 200, `${shown} shown`);
});

test('a month name gives way to a trail date printed in the same place', () => {
  const feb = monthLabels(monthMarks(TODAY), []).find((m) => m.text === 'Feb')!;
  assert.ok(feb);
  const names = monthLabels(monthMarks(TODAY), [{ index: 0, text: 'Feb 3', x: feb.x + 14, y: feb.y }]);
  assert.ok(names.every((m) => m.text !== 'Feb' || Math.abs(m.x - feb.x) > 40), 'moved to the other side, or left out');
});

test('a month name is never printed behind the card', () => {
  assert.deepEqual(monthLabels(monthMarks('2026-12-20'), []).map((m) => m.text), ['Jan', 'Feb']);
  assert.deepEqual(monthLabels(monthMarks('2026-12-28'), []).map((m) => m.text), ['Feb'], 'Jan has come down behind it');
});

test('the full-screen bodygraph keeps Close clear of the clock and battery', () => {
  const zoom = read('mobile/src/components/BodygraphZoom.tsx');
  assert.match(zoom, /paddingTop: insets\.top/);
  assert.doesNotMatch(zoom, /SafeAreaView/);
});

test('it opens on the tightest transit, and a pick that has gone falls back to it', () => {
  const t = trailsFor(REAL, TODAY).map((x) => ({ ...x, key: `k${x.index}` }));
  assert.equal(chosenTrail(t, null)!.index, 0);
  assert.equal(chosenTrail(t, 'k3')!.index, 3);
  assert.equal(chosenTrail(t, 'gone')!.index, 0);
  assert.equal(chosenTrail([], null), undefined);
});

test('a tap changes one layer of light: the road is not redrawn and the Timeline screen is not told', () => {
  const art = read('mobile/src/components/RoadArt.tsx');
  const resting = art.slice(art.indexOf('const RestingRoad'), art.indexOf('const TrailHeat'));
  assert.doesNotMatch(resting, /useRoadPick|chosen/);
  assert.doesNotMatch(read('mobile/src/app/(tabs)/timeline.tsx'), /useRoadPick|pickedTrail/);
  for (const t of trailsFor(REAL, TODAY)) {
    const b = trailBox(t);
    assert.ok(b.x >= 0 && b.x + b.width <= ROAD_WIDTH && b.width < ROAD_WIDTH);
    assert.ok(b.y < t.tip.y);
  }
});

test('the road is wired into the Timeline and holds still with Reduce Motion', () => {
  const art = read('mobile/src/components/RoadArt.tsx');
  assert.ok(existsSync('mobile/assets/images/road/night-road.webp'));
  assert.match(art, /reduce \? 1 : withDelay/);
  const t = read('mobile/src/app/(tabs)/timeline.tsx');
  assert.match(t, /hero=\{<RoadArt trails=\{trails\}/);
  assert.match(t, /setLens\('stoplight'\)/, 'the full list of slow transits is one tap away');
});

test('the card takes its own room, so two rows of links can never cover the next heading', () => {
  const src = read('mobile/src/components/RoadHero.tsx');
  assert.doesNotMatch(src, /cardWrap/, 'the card stands in the page and is not laid over it');
  assert.match(src, /minHeight: ROAD_CARD_TOP \* scale \+ up/, 'the sky above it is as tall as the picture');
  const card = src.match(/\n {2}card: \{[^}]*\}/)?.[0] ?? '';
  assert.ok(card, 'the card has a style');
  assert.doesNotMatch(card, /position: 'absolute'/);
});
