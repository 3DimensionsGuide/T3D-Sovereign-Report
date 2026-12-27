/**
 * The Earthly and Cosmic Vehicles (Dec 26, 2026): the Cosmic is the same birth read from the sidereal zodiac by the same
 * rules, the Earthly chart does not move, the guide follows the T3D teaching, and the app always says which one it shows.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { calculateHumanDesign } from '../../src/server/engines/human_design';
import { cosmicVehicle } from '../../src/server/engines/cosmicVehicle';
import { calculateAstrology } from '../../src/server/engines/astrology';
import { buildChartDrawingData } from '../../src/server/engines/chartData';
import { longitudeToGate } from '../../src/server/engines/mandala';
import { dualVehicleGuide } from '../../src/lib/app/dualVehicle';
import { buildEntry } from '../../src/lib/app/glossary';
import { sameVehicle } from '../../mobile/src/lib/termIds';
import { merkabahPoints, vehiclesFitSideBySide } from '../../mobile/src/lib/merkabah';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const birth = { birthDate: '1990-03-03', birthTime: '02:01', latitude: 40.71, longitude: -74, timezone: 'America/New_York' };
const hd = calculateHumanDesign(birth);
const astro = calculateAstrology(birth);

test('the Cosmic Vehicle puts the sidereal planets on the same gate wheel', () => {
  const cosmic = cosmicVehicle(hd)!;
  for (const planet of ['sun', 'moon', 'mars', 'northNode'] as const) {
    const want = longitudeToGate(astro.sidereal[planet].longitude);
    const got = cosmic.activeGates.find((g) => g.epoch === 'personality' && g.planet === planet)!;
    assert.deepEqual([got.gate, got.line], [want.gate, want.line], planet);
  }
  assert.equal(cosmic.activeGates.length, hd.activeGates.length);
});

test('checked against an independent calculation (another planet library, hand-written tables)', () => {
  const cosmic = cosmicVehicle(hd)!;
  assert.deepEqual([hd.type, hd.authority, hd.profile], ['Manifesting Generator', 'Sacral', '2/4']);
  assert.deepEqual([cosmic.type, cosmic.authority, cosmic.profile], ['Generator', 'Emotional', '6/2']);
});

test('a saved chart without its two moments gives no Cosmic Vehicle rather than a wrong one', () => {
  assert.equal(cosmicVehicle({}), null);
  assert.equal(cosmicVehicle(null), null);
  assert.equal(buildChartDrawingData(astro, hd, null).cosmic, null);
});

test('the Earthly bodygraph sent to the app is still the saved chart', () => {
  const d = buildChartDrawingData(astro, hd, cosmicVehicle(hd));
  assert.equal(d.humanDesign.type, hd.type);
  assert.deepEqual(d.humanDesign.definedCenters, hd.definedCenters);
  assert.equal(d.cosmic!.vehicle.type, 'Generator');
});

test('the guide: practical matters to the Earthly, callings to the Cosmic, both Authorities when a choice touches both', () => {
  const g = dualVehicleGuide({ type: 'Generator', authority: 'Sacral' }, { type: 'Projector', authority: 'Emotional' });
  assert.equal(g.steps.length, 3);
  assert.match(g.steps[0]!, /practical life.*Earthly.*respond/);
  assert.match(g.steps[1]!, /spiritual callings.*Cosmic.*wait for the invitation/);
  assert.match(g.steps[2]!, /wait for both: a yes from your gut \(Earthly\) and .* \(Cosmic\)/);
  assert.match(g.balance, /Neither one leads/);
});

test('the guide has words for every Type and Authority, and does not repeat itself when they match', () => {
  const types = ['Generator', 'Manifesting Generator', 'Projector', 'Manifestor', 'Reflector'];
  const authorities = ['Sacral', 'Emotional', 'Splenic', 'Ego', 'Self-Projected', 'Mental', 'Lunar'];
  for (const type of types) for (const authority of authorities) {
    const g = dualVehicleGuide({ type, authority }, { type, authority });
    assert.equal(g.steps.length, 2);
    assert.match(g.steps[0]!, new RegExp(`^Both of your vehicles are ${type}s`));
    assert.match(g.steps[1]!, /share an Authority/);
    assert.doesNotMatch(g.steps.join(' '), /follow its Strategy|a clear yes|undefined/);
  }
});

test('the app says which vehicle is showing, and a sheet opened from the Cosmic one speaks for the Cosmic one', () => {
  const panels = read('mobile/src/components/ChartPanels.tsx');
  assert.match(panels, /Your Earthly Vehicle: standard Human Design/);
  assert.match(panels, /Your Cosmic Vehicle: the same birth read from the stars/);
  assert.match(panels, /id=\{idFor\(gateId\(g\.gate\)\)\}/);
  assert.doesNotMatch(panels.slice(panels.indexOf('export function BodygraphPanel')), /id=\{channelId\(|id=\{gateId\(|open\(centerId\(/);
  assert.match(read('mobile/src/components/Explain.tsx'), /'In your Cosmic Vehicle'/);
  const route = read('src/app/api/app/explain/route.ts');
  assert.match(route, /cosmicVehicle\(/);
});

test('My Chart shows the card only when the Cosmic Vehicle is there, and both terms can be looked up', () => {
  assert.match(read('mobile/src/app/(tabs)/chart.tsx'), /drawing\.data\?\.cosmic \? \(/);
  assert.match(read('mobile/src/components/DualVehicleCard.tsx'), /12:00 noon because no birth time/);
  for (const id of ['hd:dualvehicle', 'hd:merkabah']) assert.ok(buildEntry(id, {} as never), id);
});

test('the Merkabah is two equal triangles, Earthly down and Cosmic up', () => {
  const p = merkabahPoints(100);
  const ys = (s: string) => s.split(' ').map((q) => Number(q.split(',')[1]));
  assert.equal(Math.max(...ys(p.earthly)), 98);
  assert.equal(Math.min(...ys(p.cosmic)), 2);
});

test('a Type name never breaks mid-word: the vehicles stack when the text is larger or the phone narrower', () => {
  assert.equal(vehiclesFitSideBySide(393, 1), true);
  assert.equal(vehiclesFitSideBySide(393, 1.12), true); // the text size where "Manifesting" first split
  assert.equal(vehiclesFitSideBySide(393, 1.35), false);
  assert.equal(vehiclesFitSideBySide(320, 1), false);
  assert.match(read('mobile/src/components/DualVehicleCard.tsx'), /stacked && styles\.stacked/);
});

test('Related terms stay with the vehicle they were opened from', () => {
  assert.equal(sameVehicle('cosmic:hd:gate:35', 'hd:center:throat'), 'cosmic:hd:center:throat');
  assert.equal(sameVehicle('hd:gate:35', 'hd:center:throat'), 'hd:center:throat');
  assert.equal(sameVehicle('cosmic:hd:dualvehicle', 'astro:sidereal'), 'astro:sidereal');
  assert.equal(sameVehicle(null, 'hd:gate:1'), 'hd:gate:1');
  assert.match(read('mobile/src/components/Explain.tsx'), /sameVehicle\(currentId, r\.id\)/);
});
