/**
 * Report audit, group B (December 30, 2026): the paid reports hold the reader's own charts, and every active Gate and
 * channel, named and explained.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CENTER_SHAPES as APP_SHAPES, CURVED_CHANNELS, GATE_ANCHORS as APP_ANCHORS } from '../../mobile/src/charts/bodygraphLayout';
import { CENTER_SHAPES, CURVED, GATE_ANCHORS, SLOTS } from '../../src/lib/report/shared/bodygraphLayout';
import { CHANNEL_READINGS, channelKey } from '../../src/lib/app/channelReadings';
import { CHANNELS, GATE_KEYNOTES } from '../../src/lib/report/section3/gate-content';
import { GATE_BIRTH } from '../../src/lib/report/advanced/vehicle/gate-birth-content';

const read = (p: string) => readFileSync(p, 'utf8');

test('the report and the app draw the same body', () => {
  assert.deepEqual(CENTER_SHAPES, APP_SHAPES);
  assert.deepEqual(GATE_ANCHORS, APP_ANCHORS);
  assert.deepEqual(CURVED, CURVED_CHANNELS);
  assert.equal(SLOTS.length, 36);
});

test('all 64 Gates and all 36 channels have words, with no health claims and no predictions', () => {
  for (let g = 1; g <= 64; g++) {
    const r = GATE_BIRTH[g];
    assert.ok(r && GATE_KEYNOTES[g], `Gate ${g}`);
    for (const line of [r.gift, r.watch]) {
      assert.match(line, /^[A-Z].*\.$/, `Gate ${g}: ${line}`);
      assert.ok(line.length <= 120, `Gate ${g} is too long`);
      assert.doesNotMatch(line, /\b(you will|depress\w*|disease|illness|heal|cure|diagnos\w*)\b/i, `Gate ${g}: ${line}`);
      assert.doesNotMatch(line, /—/);
    }
  }
  for (const c of CHANNELS) {
    const r = CHANNEL_READINGS[channelKey(c.gates[0], c.gates[1])];
    assert.ok(r, c.name);
    // The report turns these openings into sentences about the reader.
    assert.match(r.theme, /^This channel (carries|connects) /, c.name);
    assert.match(r.shadow, /^It tips over /, c.name);
    assert.doesNotMatch(`${r.theme} ${r.shadow} ${r.guidance}`, /depress/i, c.name);
  }
});

test('both charts are in the Base Report, and no page sends the reader elsewhere for a chart', () => {
  const base = read('src/lib/report/SovereignReport.tsx');
  assert.match(base, /<PageBodygraph [^>]*\/>,\s+<Page11TypeStrategy/);
  assert.match(base, /data\.wheel \? \[<PageBirthChart/);
  for (const f of ['shared/ChartComponents.tsx', 'section3/Page11TypeStrategy.tsx', 'section5/Page27TropicalBigThree.tsx', 'section4/Page22Pinnacles.tsx']) {
    assert.doesNotMatch(read(`src/lib/report/${f}`), /FieldLibraryCallout|requires accurate birth data/, f);
  }
});

test('the Advanced Report draws every Gate and reads every channel and Gate; a Reflector has no channel page', () => {
  const gen = read('src/lib/report/advancedSovereignReportGenerator.ts');
  assert.match(gen, /if \(hasChannels\(reportData\)\) pages\.push\(React\.createElement\(Page02cChannels/);
  assert.match(gen, /React\.createElement\(Page02dGates/);
  assert.match(read('src/lib/report/advanced/vehicle/Page02Bodygraph.tsx'), /<BodygraphDrawing data=\{data\} width=\{\d+\} gates \/>/);
});

test('no page promises "every transit": the report reads the five slow planets', () => {
  for (const f of ['src/lib/products/catalog.ts', 'src/components/home/WhatsInside.tsx']) {
    assert.doesNotMatch(read(f), /every (live )?transit/, f);
  }
});
