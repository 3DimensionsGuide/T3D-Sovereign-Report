/** Slow-transit dates: the same transit gives the same start, end and closest day whichever day it is asked about. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { closestPass, orbWindow } from '../../src/server/engines/orbWindow';

// A planet drifting 0.05° a day, exact at day 100.37: within 3° from 40.37 to 160.37.
const steady = (jd: number) => Math.abs(jd - 100.37) * 0.05;
// A retrograde loop that turns round 0.4° short of exact at day 50.8, like Saturn opposing a Sun.
const loop = (jd: number) => 0.4 + ((jd - 50.8) ** 2) * 0.001;

test('the window ends at the real crossing, whatever day it is measured from', () => {
  for (const f of [steady, loop]) {
    const answers = [45, 46, 46.5, 47, 48.25, 61, 70].map((from) => orbWindow(f, from, 3, 2));
    for (const [a, b] of answers) {
      assert.ok(Math.abs(a - answers[0]![0]) < 1e-6 && Math.abs(b - answers[0]![1]) < 1e-6);
      assert.ok(Math.abs(f(a) - 3) < 1e-6 && Math.abs(f(b) - 3) < 1e-6);
    }
  }
  const [from, to] = orbWindow(steady, 99, 3, 2);
  assert.ok(Math.abs(from - 40.37) < 1e-6 && Math.abs(to - 160.37) < 1e-6);
});

test('the closest pass is the true low point, not the nearest grid day', () => {
  for (const from of [0, 0.7, 1.3]) {
    const near = closestPass(loop, from, 100, 2);
    assert.ok(Math.abs(near.jd - 50.8) < 0.01 && Math.abs(near.orb - 0.4) < 1e-6);
    assert.ok(Math.abs(closestPass(steady, from, 180, 2).jd - 100.37) < 1e-4);
  }
});

test('a closest pass at the edge of the window stays inside it', () => {
  const p = closestPass((jd) => 5 - jd, 0, 3.5, 2);
  assert.equal(p.jd, 3.5);
});

test('a window that never closes stops instead of running on', () => {
  const [a, b] = orbWindow(() => 1, 0, 3, 2);
  assert.ok(a <= -1500 && b >= 1500 && b < 1510);
});

test('the Timeline engine solves its dates and gives them in the person\'s own calendar', () => {
  const s = readFileSync('src/server/engines/timeline.ts', 'utf8');
  assert.doesNotMatch(s, /orbSpan/);
  assert.match(s, /isoDay\(jd - input\.tzOffsetMinutes \/ 1440\)/);
  assert.equal((s.match(/windowEnd: localDay\(we\)/g) ?? []).length, 2);
});
