import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stoplightLamp, vehicleLamp, type VehicleGateData } from '../../src/lib/app/signal';

const read = (p: string) => readFileSync(p, 'utf8');

const vehicle = (natalGates: number[], sun: number): VehicleGateData => ({
  type: 'Generator', authority: 'Sacral', natalGates,
  transit: { sun, moon: 2 },
  channels: [[10, 20]],
  gateCenter: { 10: 'g_center', 20: 'throat', 2: 'g_center' },
  undefinedCenters: [],
} as unknown as VehicleGateData);

test('Today writes a channel with an en dash held on one line, as the Timeline does', () => {
  const l = vehicleLamp(vehicle([20], 10));
  assert.match(l.reason, /Channel 10\u2060–\u206020/);
  assert.doesNotMatch(l.reason, /Channel 10-20/);
});

test('a transit card title uses the same verbs as the Timeline', () => {
  const card = read('src/lib/app/transitCard.ts');
  assert.match(card, /conjunction: 'meets', sextile: 'sextiles', square: 'squares', trine: 'trines', opposition: 'opposes'/);
  assert.match(card, /title: `\$\{BODY_NAME\[transiting\]\} \$\{ASPECT_VERB\[aspect\]\} your \$\{NATAL_NAME\[natal\]\}`/);
  assert.doesNotMatch(card, /ASPECT_NAME/);
});

test('the Stoplight reason follows the title after a colon, so the sentence has one verb', () => {
  assert.equal(stoplightLamp({ nature: 'flow', peak: false }, 'Mercury sextiles your Mercury').reason,
    'Mercury sextiles your Mercury: an easy current.');
  assert.equal(stoplightLamp({ nature: 'friction', peak: false }, 'Mars squares your Moon').reason,
    'Mars squares your Moon: some friction, so go carefully.');
  assert.equal(stoplightLamp({ nature: 'friction', peak: true }, 'Mars squares your Moon').reason,
    'Mars squares your Moon: at its peak, with friction. Give it room.');
  assert.equal(stoplightLamp({ nature: 'neutral', peak: false }, 'Venus meets your Sun').reason,
    'Venus meets your Sun: a blend that does not push against you.');
});

test('the Road check carries on the sentence after "Lean in:" in lower case', () => {
  assert.match(read('src/lib/app/triadToday.ts'), /Lean in: \$\{lowerFirst\(p\.leanIn\)\}`/);
});
