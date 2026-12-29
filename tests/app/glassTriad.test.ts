/** The glass Triad on My Chart: every piece stands in its place at every angle, and it only moves while it is watched. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import {
  answer, clampTurn, COIN, COIN_PICTURE, COIN_RADIUS, coinFrame, CORNER, GEM, glassFrame, lay, lit, MAX_TURN, PYRAMID, RAIL_PICTURE, RING, RING_RADIUS,
  ROOM, RUN, runner, seen, SIDES, SPHERE, spoke, SWAY, SWAY_MS, swayTime, unitOf,
} from '../../mobile/src/lib/glassTriad';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const at = (name: string) => new URL(`../../mobile/assets/images/triad/${name}.webp`, import.meta.url);
const TURNS = [-MAX_TURN, -SWAY, 0, 7, SWAY, MAX_TURN];
const component = read('mobile/src/components/GlassTriad.tsx');
const parts = read('mobile/src/components/TriadParts.tsx');

function size(name: string): { w: number; h: number } {
  const b = readFileSync(at(name));
  assert.equal(b.toString('ascii', 12, 16), 'VP8X', name);
  return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
}

test('turned as far as it goes, the object stays inside its box on every iPhone width', () => {
  for (const width of [272, 312, 345, 392]) {
    const unit = unitOf(width);
    for (const turn of TURNS) {
      for (const lens of RUN) {
        const p = seen(CORNER[lens].x, 0, CORNER[lens].z, turn, unit);
        const r = RING_RADIUS * unit * p.scale;
        assert.ok(Math.abs(p.x) + r <= width / 2, `${lens} at ${turn} on ${width}`);
        assert.ok(p.y - r >= -ROOM.above * unit && p.y + r <= ROOM.below * unit, `${lens} up and down at ${turn}`);
      }
    }
  }
});

test('the pieces and the coin never touch each other', () => {
  const unit = 100;
  for (const turn of TURNS) {
    const c = seen(COIN.x, 0, COIN.z, turn, unit);
    for (const lens of RUN) {
      const p = seen(CORNER[lens].x, 0, CORNER[lens].z, turn, unit);
      assert.ok(Math.hypot(p.x - c.x, p.y - c.y) > (RING_RADIUS + COIN_RADIUS) * unit, `${lens} at ${turn}`);
      assert.ok(spoke(lens, turn, unit).length > 10);
    }
  }
});

test('a side lies on the line between its two corners at every angle', () => {
  const unit = 100;
  for (const turn of TURNS) {
    SIDES.forEach(({ from, to }, i) => {
      const a = seen(CORNER[from].x, 0, CORNER[from].z, turn, unit);
      const b = seen(CORNER[to].x, 0, CORNER[to].z, turn, unit);
      const p = lay(i, 'light', turn, unit);
      const off = Math.abs((b.y - a.y) * p.x - (b.x - a.x) * p.y + b.x * a.y - b.y * a.x) / Math.hypot(b.x - a.x, b.y - a.y);
      assert.ok(off < 1.2, `side ${i} at ${turn} is ${off.toFixed(2)} off`);
      const slope = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      assert.ok(Math.abs(slope - p.angle) < 1.5);
      assert.ok(p.stretch > 0.75 && p.stretch < 1.1);
    });
  }
});

test('turning shows one picture after another with no jump', () => {
  assert.deepEqual(glassFrame(0), { index: 0, next: 1, blend: 0 });
  assert.deepEqual(glassFrame(-3), { index: 29, next: 0, blend: 0 });
  assert.equal(glassFrame(4.5).blend, 0.5);
  assert.equal(glassFrame(90).index, 0);
  assert.deepEqual([coinFrame(0).index, coinFrame(0).blend, coinFrame(0).width], [12, 0, 1]);
  for (const t of TURNS) {
    const f = coinFrame(t);
    assert.ok(f.index >= 0 && f.next <= COIN_PICTURE.frames - 1);
    assert.ok(Math.abs(f.width - 1) < 0.1 && Math.abs(f.nextWidth - 1) < 0.1);
  }
  // The coin has the same face on both sides, and is never stretched when it is seen almost edge on.
  assert.deepEqual(coinFrame(180), coinFrame(0));
  for (let t = -400; t <= 400; t += 1.7) {
    const f = coinFrame(t);
    assert.ok(f.index >= 0 && f.next < COIN_PICTURE.frames && f.blend >= 0 && f.blend <= 1 && f.width > 0.6 && f.width < 1.5 && f.nextWidth > 0.6 && f.nextWidth < 1.5, `${t}`);
  }
  assert.equal(clampTurn(200), MAX_TURN);
  assert.equal(swayTime(-SWAY, SWAY), SWAY_MS);
  assert.ok(swayTime(19, 20) >= 900);
});

test('light runs down one side, then the next, and each corner answers as it passes', () => {
  for (const lap of [0.5, 1.5, 2.5, 3.5]) {
    const bright = [0, 1, 2].filter((side) => runner(side, lap, 0, 100).light > 0);
    assert.deepEqual(bright, [Math.floor(lap) % 3]);
  }
  assert.equal(answer(0, 0), 1);
  assert.equal(answer(0, 2.999) > 0.9, true, 'the lap closes on the Vehicle');
  assert.equal(answer(1, 0.5), 0);
});

test('the lights come on in order, and all of them finish', () => {
  for (let part = 0; part < 4; part++) {
    assert.equal(lit(part, 0), 0);
    assert.equal(lit(part, 1), 1, `part ${part}`);
  }
  assert.ok(lit(0, 0.25) > lit(1, 0.25) && lit(1, 0.35) > lit(2, 0.35));
});

test('every picture has the shape the app draws it in, and the set stays small', () => {
  const shapes: [string, number, number][] = [
    ['gem', GEM.width * GEM.columns, GEM.height * GEM.rows], ['gem-lit', GEM.width, GEM.height], ['gem-dark', GEM.width, GEM.height],
    ['pyramid', PYRAMID.width * PYRAMID.columns, PYRAMID.height * PYRAMID.rows], ['pyramid-lit', PYRAMID.width, PYRAMID.height],
    ['pyramid-dark', PYRAMID.width, PYRAMID.height], ['sphere-lit', SPHERE, SPHERE], ['sphere-dark', SPHERE, SPHERE],
    ['coin', COIN_PICTURE.columns, COIN_PICTURE.rows], ['coin-front', 1, 1], ['ring', RING, RING],
    ...[0, 1, 2].flatMap((i): [string, number, number][] => [[`light-${i}`, RAIL_PICTURE.width, RAIL_PICTURE.height], [`rod-${i}`, RAIL_PICTURE.width, RAIL_PICTURE.height]]),
  ];
  let bytes = 0;
  let unpacked = 0;
  for (const [name, w, h] of shapes) {
    assert.ok(existsSync(at(name)), name);
    const s = size(name);
    assert.ok(Math.abs(s.w / s.h - w / h) / (w / h) < 0.01, `${name}: ${s.w} x ${s.h}`);
    assert.match(parts, new RegExp(`triad/${name}\\.webp`));
    bytes += statSync(at(name)).size;
    unpacked += s.w * s.h * 4;
  }
  assert.equal(size('gem').w % GEM.columns + size('gem').h % GEM.rows + size('pyramid').w % PYRAMID.columns + size('pyramid').h % PYRAMID.rows, 0);
  assert.ok(bytes < 2_500_000, `${bytes}`);
  assert.ok(unpacked < 42_000_000, `${unpacked} unpacked`);
});

test('it moves only while it is watched, and stays still with Reduce Motion', () => {
  assert.match(component, /const running = focused && inView && !held;/);
  assert.match(component, /if \(reduce \|\| !running\) return undefined;/);
  assert.match(component, /if \(reduce \|\| !running \|\| !ready\) return undefined;/);
  assert.match(component, /\{reduce \? null : RUN\.map/);
  assert.match(component, /useSheet\(GEMS, awake\)/);
  assert.match(read('mobile/src/app/(tabs)/chart.tsx'), /checkTriad\.current\?\.\(\)/);
  // Kept out since one of them closed the app on a phone.
  assert.doesNotMatch(component, /useFrameCallback|runOnJS|useAnimatedSensor|exiting=/);
});

test('a slide turns it, up and down still scrolls, and the end of a slide is not a tap', () => {
  assert.match(component, /onStartShouldSetPanResponder: \(\) => false/);
  assert.match(component, /isTurning\(g\.dx, g\.dy\)/);
  assert.match(component, /if \(!slid\(\)\) open\(lens\)/);
  assert.match(component, /if \(slid\(\)\) return;/);
});

test('each corner is a button that says what it shows and where it goes', () => {
  assert.equal((component.match(/\{words\('/g) ?? []).length, 3);
  assert.match(component, /Opens your \$\{LENS_LABEL\[lens\]\} reading\./);
  assert.match(component, /words: \{ gap: 2, minHeight: 48 \}/);
  assert.match(component, /Math\.max\(56, 0\.9 \* unit\)/);
  assert.match(component, /pointerEvents="none" accessibilityElementsHidden/);
});

test('no piece hangs from a point without a size, which a reused iPhone view would leave in its old place', () => {
  const files = readdirSync('mobile/src', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.tsx'));
  assert.ok(files.length > 40);
  for (const f of files) {
    const code = readFileSync(`mobile/src/${f}`, 'utf8').replace(/(text)?[sS]hadowOffset: \{[^}]*\}/g, '');
    assert.doesNotMatch(code, /width: 0, height: 0/, f);
  }
  const parts = readFileSync('mobile/src/components/TriadParts.tsx', 'utf8');
  assert.match(parts, /export const POINT = \{ width: 1, height: 1 \}/);
  for (const f of ['GlassTriad', 'Opening', 'intro/IntroTriad']) {
    assert.match(readFileSync(`mobile/src/components/${f}.tsx`, 'utf8'), /point: \{ position: 'absolute', left: 0, top: 0, \.\.\.POINT \}/, f);
  }
});
