import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWheelModel, formatPlacement, leftEdgeLongitude, pointAt, signIndex, spreadLongitudes, wholeSignHouse,
} from '../../src/lib/sample/natalWheel';

const circGap = (a: number, b: number) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };

test('signs and Whole Sign houses count from the Ascendant sign', () => {
  assert.equal(signIndex(0), 0);
  assert.equal(signIndex(359.9), 11);
  assert.equal(wholeSignHouse(200, 195), 1);   // same sign as the Ascendant
  assert.equal(wholeSignHouse(10, 195), 7);    // Aries is the 7th from Libra
  assert.equal(wholeSignHouse(185, 195), 1);
  assert.equal(wholeSignHouse(170, 195), 12);  // Virgo is the 12th from Libra
});

test('the left edge is the start of the Ascendant sign, or 0 Aries with no Ascendant', () => {
  assert.equal(leftEdgeLongitude(null), 0);
  assert.equal(leftEdgeLongitude(195), 180);
});

test('longitude runs counter-clockwise from the left edge', () => {
  const left = pointAt(100, 100, 50, 0, 0);
  assert.ok(Math.abs(left.x - 50) < 1e-9 && Math.abs(left.y - 100) < 1e-9, 'edge is at the left');
  const quarter = pointAt(100, 100, 50, 90, 0);   // a quarter turn on: the bottom (y grows downward)
  assert.ok(Math.abs(quarter.x - 100) < 1e-9 && Math.abs(quarter.y - 150) < 1e-9);
  const half = pointAt(100, 100, 50, 180, 0);
  assert.ok(Math.abs(half.x - 150) < 1e-9 && Math.abs(half.y - 100) < 1e-9, 'half turn is at the right');
});

test('spread labels keep their order and end up at least the minimum gap apart', () => {
  const crowded = [10, 11, 12, 13, 14, 15, 200, 201, 355, 356.5];
  const out = spreadLongitudes(crowded, 9);
  const sorted = out.map((l, i) => ({ l, i })).sort((a, b) => a.l - b.l);
  for (let k = 0; k < sorted.length; k++) {
    const nx = sorted[(k + 1) % sorted.length]!;
    assert.ok(circGap(sorted[k]!.l, nx.l) >= 9 - 0.01, `labels ${k} and ${k + 1} are too close`);
  }
  // order around the circle is the same as before
  const before = crowded.map((l, i) => ({ l: l % 360, i })).sort((a, b) => a.l - b.l).map(o => o.i);
  const after = sorted.map(o => o.i);
  const rot = after.indexOf(before[0]!);
  assert.deepEqual([...after.slice(rot), ...after.slice(0, rot)], before);
});

test('labels already far apart do not move', () => {
  const spread = [0, 90, 180, 270];
  assert.deepEqual(spreadLongitudes(spread, 8), spread);
});

test('a fully crowded set is returned as is rather than looping forever', () => {
  const many = Array.from({ length: 40 }, (_, i) => i);
  assert.equal(spreadLongitudes(many, 10).length, 40);
});

test('the wheel model reads stored longitudes and hides houses without an exact time', () => {
  const chart = {
    sun: { longitude: 187.5, retrograde: false },
    moon: { longitude: 6.25, retrograde: false },
    mercury: { longitude: 209.4, retrograde: true },
    northNode: { longitude: 12, retrograde: true },
    venus: { longitude: 'bad' },
  };
  const withTime = buildWheelModel(chart, 100)!;
  assert.equal(withTime.bodies.length, 4, 'a body with no usable longitude is skipped');
  assert.equal(withTime.leftEdge, 90);
  assert.equal(withTime.bodies[0]!.sign, 'Libra');
  assert.equal(withTime.bodies[0]!.house, wholeSignHouse(187.5, 100));
  assert.equal(withTime.bodies.find(b => b.key === 'mercury')!.retrograde, true);
  assert.equal(withTime.bodies.find(b => b.key === 'northNode')!.retrograde, false, 'the node is not shown as retrograde');

  const noTime = buildWheelModel(chart, null)!;
  assert.equal(noTime.leftEdge, 0);
  assert.equal(noTime.ascLongitude, null);
  assert.ok(noTime.bodies.every(b => b.house === null));
});

test('no usable chart gives no wheel', () => {
  assert.equal(buildWheelModel(null, null), null);
  assert.equal(buildWheelModel({ sun: {} }, null), null);
});

test('placements read as degrees, minutes and sign', () => {
  const b = buildWheelModel({ sun: { longitude: 187.5381 } }, null)!.bodies[0]!;
  assert.equal(formatPlacement(b), "7\u00B0 32' Libra");
});

import { ascendantFromChart } from '../../src/lib/sample/natalWheel';

test('the Ascendant is read from the stored shapes, and is null rather than 0 when missing', () => {
  assert.equal(ascendantFromChart({ houses: { ascendant: { longitude: 195.5 } } }), 195.5);
  assert.equal(ascendantFromChart({ houses: { asc: 10 } }), 10);
  assert.equal(ascendantFromChart({ houses: { cusps: [370, 40] } }), 10);
  assert.equal(ascendantFromChart({ houses: {} }), null);
  assert.equal(ascendantFromChart({}), null);
  assert.equal(ascendantFromChart(null), null);
});

import { findAspects, BODY_GLYPHS, SIGN_GLYPHS, WHEEL_BODIES } from '../../src/lib/sample/natalWheel';

test('aspects are found within their orbs, across the 0/360 line, and the node and conjunctions are left out', () => {
  const asp = findAspects([
    { key: 'sun', longitude: 10 },        // opposition to Moon (186 apart: 176 across the line)
    { key: 'moon', longitude: 190 },
    { key: 'mars', longitude: 130.5 },     // trine to Sun (120.5)
    { key: 'venus', longitude: 100 },      // square to Sun (90)
    { key: 'saturn', longitude: 70 },      // sextile to Sun (60)
    { key: 'jupiter', longitude: 12 },     // conjunction to Sun: not drawn
    { key: 'northNode', longitude: 190 },  // never drawn
  ]);
  const has = (a: string, b: string, kind: string) => asp.some(x => ((x.a === a && x.b === b) || (x.a === b && x.b === a)) && x.kind === kind);
  assert.ok(has('sun', 'moon', 'opposition'));
  assert.ok(has('sun', 'mars', 'trine'));
  assert.ok(has('sun', 'venus', 'square'));
  assert.ok(has('sun', 'saturn', 'sextile'));
  assert.ok(!asp.some(x => (x.a === 'sun' && x.b === 'jupiter') || (x.a === 'jupiter' && x.b === 'sun')));
  assert.ok(!asp.some(x => x.a === 'northNode' || x.b === 'northNode'));
  assert.equal(asp.find(x => x.kind === 'trine')!.hard, false);
  assert.equal(asp.find(x => x.kind === 'square')!.hard, true);
});

test('every body and sign has a glyph', () => {
  for (const b of WHEEL_BODIES) assert.ok(BODY_GLYPHS[b.key], b.key);
  assert.equal(SIGN_GLYPHS.length, 12);
});
