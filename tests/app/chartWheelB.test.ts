/**
 * My Chart → Wheel, group B (Dec 21, 2026): the wheel's two options are quiet chips, not two more gold bars;
 * Ascendant and Midheaven are listed (only when the birth time is known); AC / MC sit at the glyphs' size;
 * the key is grouped by meaning; a term sheet shows your own placement first, with one accent.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { wholeSignHouse } from '../../mobile/src/lib/copyText';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const panels = read('mobile/src/components/ChartPanels.tsx');
const explain = read('mobile/src/components/Explain.tsx');

test('the zodiac and sky options are quiet chips, not gold segmented bars', () => {
  const wheel = panels.slice(panels.indexOf('export function WheelPanel'), panels.indexOf('const VEHICLE_OPTIONS'));
  assert.doesNotMatch(wheel, /<Segmented /);
  assert.equal((wheel.match(/<OptionChips /g) ?? []).length, 2); // zodiac and sky
  assert.match(panels, /optionChipOn: \{ backgroundColor: colors\.picked \}/);
  assert.match(panels, /label: 'Birth \+ today'/);
});

test('Ascendant and Midheaven are listed with their whole-sign house, only when the birth time is known', () => {
  assert.match(panels, /\{birthTimeKnown \? \(\['ascendant', 'midheaven'\] as const\)/);
  assert.match(read('mobile/src/app/(tabs)/chart.tsx'), /<WheelPanel [^>]*birthTimeKnown=\{profile\.birthTimeKnown\}/);
  assert.equal(wholeSignHouse(216, 216), 1);      // Scorpio rising, Scorpio → 1
  assert.equal(wholeSignHouse(141, 216), 10);     // Leo Midheaven with Scorpio rising → 10
  assert.equal(wholeSignHouse(5, 350), 2);        // Aries after a Pisces rising → 2
});

test('AC and MC in the aspect chips are set small, at the glyphs\' size', () => {
  assert.match(panels, /angleMark: \{ fontFamily: fonts\.bodyMedium, fontSize: 13/);
  assert.equal((panels.match(/<PointMark p=/g) ?? []).length, 3);
});

test('the key is grouped by meaning: Easy, Friction, Neutral', () => {
  assert.match(panels, /<LegendRow kind="flow" word="Easy"/);
  assert.match(panels, /<LegendRow kind="friction" word="Friction"/);
  assert.match(panels, /<LegendRow kind="neutral" word="Neutral"/);
  assert.doesNotMatch(panels, /Trine · flow/);
});

test('a term sheet shows "In your chart" before the general explanation, with one accent', () => {
  const yours = explain.indexOf("'In your Cosmic Vehicle' : 'In your chart'}</Text>");
  assert.ok(yours > explain.indexOf('<Text style={styles.summary}>'));
  assert.ok(yours < explain.indexOf('<TermPicture '));
  assert.ok(yours < explain.indexOf('{entry.body.map('));
  assert.doesNotMatch(explain.slice(explain.indexOf('  yours: {'), explain.indexOf('  yours: {') + 200), /goldEdge/);
});
