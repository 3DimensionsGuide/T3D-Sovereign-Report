import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { CHECKS, DARK, GLASS_HEIGHT, GLASS_WIDTH, LAMP_BOX, LAMP_CENTER, lampsFor, lampsOf } from '../../mobile/src/lib/checkGlass';

const read = (p: string) => readFileSync(`mobile/src/${p}`, 'utf8');
const ANSWERS = { vehicle: 'yes', road: 'unsure', stoplight: 'red' };

test('a lamp lights when its check is finished, in the color of its answer', () => {
  assert.deepEqual(lampsFor(ANSWERS, -1), DARK);
  assert.deepEqual(lampsFor(ANSWERS, 0), DARK, 'an answer being chosen lights nothing yet');
  assert.deepEqual(lampsFor(ANSWERS, 1), { vehicle: 'go', road: null, stoplight: null });
  assert.deepEqual(lampsFor(ANSWERS, 2), { vehicle: 'go', road: 'slow', stoplight: null });
  assert.deepEqual(lampsFor(ANSWERS, 3), { vehicle: 'go', road: 'slow', stoplight: 'pause' });
});

test('History shows the latest saved decision, and dark glass before the first', () => {
  assert.deepEqual(lampsOf({ vehicle: 'no', road: 'toward', light: 'yellow' }), { vehicle: 'pause', road: 'go', stoplight: 'slow' });
  assert.deepEqual(lampsOf(undefined), DARK);
});

test('every lamp has a picture for every answer, inside the one it lies on, and none is heavy', () => {
  const dir = 'mobile/assets/images/checks/';
  for (const f of ['dark', ...CHECKS.flatMap((k) => ['go', 'slow', 'pause'].map((s) => `${k}-${s}`))]) {
    assert.ok(existsSync(`${dir}${f}.webp`), `${f} is missing`);
    assert.ok(statSync(`${dir}${f}.webp`).size < 260_000, `${f} is too heavy`);
  }
  for (const k of CHECKS) {
    const b = LAMP_BOX[k];
    assert.ok(b.x >= 0 && b.x + b.w <= GLASS_WIDTH && b.y + b.h <= GLASS_HEIGHT);
    assert.ok(LAMP_CENTER[k] > b.x && LAMP_CENTER[k] < b.x + b.w);
  }
});

test('the picture is hidden from VoiceOver, still with Reduce Motion, and the words say what it shows', () => {
  const glass = read('components/practice/CheckGlass.tsx');
  assert.match(glass, /accessibilityElementsHidden/);
  assert.match(glass, /if \(reduce\) light\.value = state \? 1 : 0;/);
  assert.doesNotMatch(glass, /useFrameCallback|runOnJS|exiting=|TextPath|useAnimatedSensor/);
  assert.match(read('app/(tabs)/practice.tsx'), /spokenLamps\(lamps\)/);
  assert.match(read('components/practice/CheckLabels.tsx'), /WORD\[lamp\]/);
});

test('a half-finished decision is kept by the page, so another part of Practice does not lose it', () => {
  assert.match(read('app/(tabs)/practice.tsx'), /const flow = useDecide\(data\);/);
  assert.doesNotMatch(read('components/practice/DecideFlow.tsx'), /useState/);
});
