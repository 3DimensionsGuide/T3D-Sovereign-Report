/**
 * My Chart → Bodygraph, group B (Dec 21, 2026): centers listed once (the chip row under the bodygraph), one Gates
 * table in Human Design's order (Sun, Earth, the Nodes, then the Moon and planets), the key grouped into Gates and
 * Centers with swatches that match the chips, and center sheets that lead with the reader's own state.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bodyForReader } from '../../src/lib/app/glossary';

const panels = readFileSync(new URL('../../mobile/src/components/ChartPanels.tsx', import.meta.url), 'utf8');

test('centers are listed once: no Defined or Open centers cards under the chip row', () => {
  assert.doesNotMatch(panels, /Defined centers \(|Open centers \(|<CenterChips /);
  assert.match(panels, /\{centerCountLine\(hd\.definedCenters\.length, hd\.undefinedCenters\.length\)\}/);
});

test('one Gates table, planet named once, in Human Design order', () => {
  assert.match(panels, /<GateTable gates=\{hd\.gates\} idFor=\{idFor\} \/>/);
  assert.match(panels, /const GATE_ORDER = \['sun', 'earth', 'northNode', 'southNode', 'moon', 'mercury'/);
  assert.doesNotMatch(panels, /<GateColumn /);
  assert.match(panels, /18\.4 means Gate 18, line 4\./);
});

test('the key reads Gates and Centers, with square swatches like the chips', () => {
  assert.match(panels, /<KeyGroup word="Gates"/);
  assert.match(panels, /<KeyGroup word="Centers"/);
  assert.match(panels, /label: 'Defined', swatch: <View style=\{\[styles\.centerMark, styles\.centerMarkOn\]\} \/>/);
  assert.doesNotMatch(panels, /label="Defined center"/);
});

test('a center sheet leads with the reader\'s own state', () => {
  const body = ['When defined: A.', 'When open: B.'];
  const open = { hd: { definedCenters: ['throat'] } } as never;
  assert.deepEqual(bodyForReader('hd:center:head', body, open), ['When open: B.', 'When defined: A.']);
  assert.deepEqual(bodyForReader('hd:center:throat', body, open), body);
  assert.deepEqual(bodyForReader('hd:gate:18', body, open), body);
});
