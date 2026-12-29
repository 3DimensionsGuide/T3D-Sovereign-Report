/** Small helpers shared by the logo lights and the glass Triad. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mixHex, stagger, wrap01 } from '../../mobile/src/lib/triadCircuit';

test('power-on steps light in order and all finish', () => {
  assert.equal(stagger(0, 0, 3), 0);
  assert.equal(stagger(1, 2, 3), 1);
  assert.ok(stagger(0.4, 0, 3) > stagger(0.4, 1, 3));
  assert.ok(stagger(0.4, 1, 3) >= stagger(0.4, 2, 3));
  for (const i of [0, 1, 2]) assert.equal(stagger(1, i, 3), 1);
});

test('wrap01 loops back to the start', () => {
  assert.ok(Math.abs(wrap01(1.25) - 0.25) < 1e-9);
  assert.equal(wrap01(0), 0);
});

test('mixHex blends two colours', () => {
  assert.equal(mixHex('#000000', '#ffffff', 0.5), '#808080');
  assert.equal(mixHex('#E5A93C', '#ffffff', 0), '#e5a93c');
});
