/** Birth details to Today: the pieces come from the person's own lines, lock into the Triad, and open the right light. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { CORNER, growing, lay, RUN, type Laid } from '../../mobile/src/lib/glassTriad';
import {
  BEAD_RADIUS, CIRCLE_MS, detail, hitAt, isBehind, lampGlass, LIGHT_OF, LINE, LINE_MS, LOCK_MS, pose, ROW, setting, stoplight,
} from '../../mobile/src/lib/introTriad';
import { carriedLamp, carryLamp, takeLamp } from '../../mobile/src/lib/lampHandoff';

const read = (p: string) => readFileSync(`mobile/src/${p}`, 'utf8');
const scene = read('components/intro/IntroTriad.tsx');
const flow = read('components/intro/IntroFlow.tsx');
const UNIT = 98;
const near = (a: number, b: number, by = 0.001) => assert.ok(Math.abs(a - b) <= by, `${a} and ${b}`);

test('each line of the details can be read before it draws in', () => {
  for (let row = 0; row < 3; row++) {
    assert.ok(detail(row, 0.5).rise > 0.99 && detail(row, 0.78).gather === 0, `line ${row}`);
    assert.equal(detail(row, 1.5).gather, 1);
  }
  // The name is the Road, the date the Vehicle, the time and place the Stoplight.
  assert.deepEqual(ROW, { road: 0, vehicle: 1, stoplight: 2 });
  assert.match(flow, /\[firstName, middleName, lastName\]/);
  assert.match(flow, /timeKnown && birthTime \? clockTime\(birthTime\) : null, place\?\.city/);
});

test('a piece starts on its own line and never jumps while it circles, however long the chart takes', () => {
  RUN.forEach((lens, i) => {
    const first = pose(lens, i, 0.8 + ROW[lens] * 0.12, 0, 0, UNIT);
    near(first.x, 0);
    near(first.z, 0.06 - ((ROW[lens] - 1) * 50) / UNIT);
    assert.equal(first.scale, 0);
    let before = pose(lens, i, 0, 0, 0, UNIT);
    for (let t = 0; t < 40; t += 1 / 60) {
      const p = pose(lens, i, t, 0, 0, UNIT);
      assert.ok(Math.hypot(p.x - before.x, p.y - before.y, p.z - before.z) < 0.09, `${lens} at ${t.toFixed(2)}`);
      assert.ok(Math.abs(p.x) < 1.2 && p.z > -0.8 && p.z < 0.6);
      before = p;
    }
  });
});

test('whenever the chart arrives, the pieces glide to their corners, lit and facing the reader', () => {
  for (const arrives of [3, 3.7, 6.2, 21.9]) {
    RUN.forEach((lens, i) => {
      let before = pose(lens, i, arrives, 0, 0, UNIT);
      for (let l = 0; l <= LOCK_MS / 1000; l += 1 / 60) {
        const p = pose(lens, i, arrives + l, l, 0, UNIT);
        assert.ok(Math.hypot(p.x - before.x, p.z - before.z) < 0.12, `${lens} jumps at ${l.toFixed(2)}`);
        assert.ok(Math.abs(p.spin - before.spin) < 16, `${lens} spins too fast at ${l.toFixed(2)}`);
        before = p;
      }
      near(before.x, CORNER[lens].x);
      near(before.y, 0);
      near(before.z, CORNER[lens].z);
      near(before.spin % 90, 0);
      assert.deepEqual([before.on, before.scale, before.opacity], [1, 1, 1]);
    });
  }
  const done = setting(10, LOCK_MS / 1000, 0);
  assert.deepEqual([done.rails, done.spokes, done.rings, done.coin, done.gold], [1, 1, 1, 1, 1]);
});

test('the gold closes only once the glass is arriving', () => {
  assert.equal(setting(5, 0, 0).rails + setting(5, 0, 0).rings + setting(5, 0, 0).spokes, 0);
  assert.equal(setting(5, hitAt(0) - 0.15, 0).rails, 0);
  assert.equal(isBehind({ x: 0, y: 1, z: 0.2 }), true);
  assert.equal(isBehind({ x: 0, y: -1, z: -0.5 }), false, 'a piece in front covers the coin');
  assert.equal(isBehind({ x: 1.1, y: 0.4, z: 0 }), false);
});

test('a side grows from its first corner and ends exactly where it belongs', () => {
  const whole = lay(0, 'light', 0, UNIT);
  assert.deepEqual(growing(whole, 1, UNIT), whole);
  const start = (p: Laid) => { const a = (p.angle * Math.PI) / 180; const half = (1.92 * UNIT * p.stretch) / 2; return [p.x - Math.cos(a) * half, p.y - Math.sin(a) * half]; };
  const [x, y] = start(whole);
  const [gx, gy] = start(growing(whole, 0.4, UNIT));
  near(x!, gx!, 0.01);
  near(y!, gy!, 0.01);
});

test('the three stand as a stoplight, red over amber over green, and the day\'s own light stays', () => {
  assert.ok(LINE.stoplight > LINE.vehicle && LINE.vehicle > LINE.road);
  assert.deepEqual(LIGHT_OF, { pause: 'stoplight', slow: 'vehicle', go: 'road' });
  RUN.forEach((lens, i) => {
    const p = pose(lens, i, 9, LOCK_MS / 1000, 0.8, UNIT);
    near(p.x, 0);
    near(p.z, LINE[lens]);
    assert.equal(p.opacity, 0, 'the round lights have taken over');
  });
  const end = stoplight(LINE_MS / 1000);
  assert.deepEqual([end.near, end.lamp, end.room, end.own, end.others], [1, 1, 1, 0, 0]);
  // The lamp is fully there before the round light under it goes.
  assert.equal(stoplight(1.5).lamp, 1);
  assert.equal(stoplight(1.5).own, 1);
  for (const state of ['go', 'slow', 'pause'] as const) {
    const g = lampGlass(state, 393);
    assert.ok(g.y > 225 && g.y < 245 && g.radius > 138 && g.radius < 144 && g.radius > BEAD_RADIUS * UNIT);
  }
});

test('the lit lamp is handed to Today once, and Today already has its words', () => {
  carryLamp('go');
  assert.equal(carriedLamp(), 'go');
  assert.equal(takeLamp(), 'go');
  assert.equal(takeLamp(), null);
  assert.match(flow, /loadLiveBundle\(made\.leadId, localDateString\(\)\)/);
  assert.match(flow, /if \(signal\) carryLamp\(signal\);/);
  assert.match(flow, /if \(!settled\.current\) setSignal/);
  const lamp = read('components/LampArt.tsx');
  assert.match(lamp, /if \(state && takeLamp\(\) === state\) \{ light\.value = 1; return; \}/);
  // If the signal is not known yet, the lamp opens dark and lights on Today as it always has.
  assert.match(read('components/LampOpening.tsx'), /state \? LAMP_LIT\[state\] : LAMP_DARK\.slow/);
});

test('with Reduce Motion nothing travels: the Triad stands still and lights up', () => {
  assert.match(scene, /if \(reduce\) \{ t\.value = 100; return undefined; \}/);
  assert.match(scene, /const alive = resting && !leaving && !reduce;/);
  assert.match(scene, /if \(!leaving \|\| reduce\) return undefined;/);
  assert.match(flow, /wait\(reduce \? 0 : CIRCLE_MS\)/);
  assert.match(scene, /pointerEvents="none" accessibilityElementsHidden/);
});

test('its pictures are small and only unpacked for the first launch', () => {
  let bytes = 0;
  for (const m of scene.matchAll(/images\/triad\/([\w-]+)\.webp/g)) {
    const at = `mobile/assets/images/triad/${m[1]}.webp`;
    assert.ok(existsSync(at), at);
    bytes += statSync(at).size;
  }
  assert.ok(bytes > 0 && bytes < 700_000, `${bytes}`);
  assert.match(scene, /const wanted = prepare \|\| active;/);
  assert.match(flow, /prepare=\{scene === 'time' \|\| scene === 'place'\}/);
  assert.ok(CIRCLE_MS + LOCK_MS < 6000);
});
