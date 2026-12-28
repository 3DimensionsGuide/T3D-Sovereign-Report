import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CLEAR, DARK_SIZE, OPENING, PREPARE, openingCenter, openingScale } from '../../mobile/src/lib/roomOpening';

const read = (p: string) => readFileSync(p, 'utf8');
const opening = read('mobile/src/components/RoomOpening.tsx');
const TABS = ['today', 'chart', 'readings', 'timeline', 'practice'];
const PHONES: [number, number, number][] = [[375, 667, 20], [393, 852, 59], [440, 956, 62], [1024, 1366, 24]];

test('at the start the dark reaches every corner, and at the end its clear middle does', () => {
  for (const [w, h, top] of PHONES) {
    const { from, to } = openingScale(w, h, top);
    const half = DARK_SIZE / 2;
    for (const tab of TABS) {
      const { x, y } = openingCenter(tab, w, top);
      assert.ok(x > 0 && x < w && y > 0 && y < h * 0.75, `${tab} opens from inside its picture`);
      for (const [cx, cy] of [[0, 0], [w, 0], [0, h], [w, h]] as const) {
        assert.ok(Math.max(Math.abs(cx - x), Math.abs(cy - y)) <= half * from, `${tab} is covered at ${w}x${h}`);
        assert.ok(Math.hypot(cx - x, cy - y) <= half * CLEAR * to, `${tab} ends fully clear at ${w}x${h}`);
      }
    }
  }
});

test('it is under half a second, and a timer always takes the dark away', () => {
  assert.ok(OPENING.ms <= 500 && OPENING.removeAfterMs > OPENING.ms && OPENING.removeAfterMs <= 1000);
  assert.match(opening, /setTimeout\(\(\) => setFinished\(turn\), OPENING\.removeAfterMs\)/);
  assert.match(opening, /opacity: on \? 1 : 0/);
});

test('it never blocks a tap, skips the first page and Reduce Motion, and is hidden from VoiceOver', () => {
  assert.match(opening, /const on = turn !== finished && !reduce;/);
  assert.match(opening, /pointerEvents="none" accessibilityElementsHidden/);
  // The same movement tools the app has already run on a phone, and nothing newer.
  assert.doesNotMatch(opening, /useFrameCallback|runOnJS|exiting=|entering=|transformOrigin|useAnimatedSensor/);
});

test('the other pages are built while the phone is idle, and the dial still waits to be seen', () => {
  assert.ok(PREPARE.firstMs >= 1500 && PREPARE.nextMs > OPENING.removeAfterMs);
  assert.match(read('mobile/src/components/TabPreparer.tsx'), /navigation\.preload\(name\)/);
  assert.match(read('mobile/src/app/(tabs)/chart.tsx'), /animate wait=\{!seen\}/);
  assert.match(read('mobile/src/components/Sigil.tsx'), /if \(wait\) return;/);
});

test('it lies over the pages and under the tab bar', () => {
  assert.match(read('mobile/src/app/(tabs)/_layout.tsx'), /<RoomOpening tab=\{[^}]+\} \/>\s*<GlassTabBar/);
});
