import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inEffect, isCenter, isWheelPoint, readAsk } from '../../mobile/src/lib/chartLinks';
import { askedContact, nowContacts } from '../../mobile/src/lib/wheelNow';
import { buildWheelScene } from '../../mobile/src/charts/wheel';
import { CENTER_LABELS } from '../../mobile/src/lib/bodygraphFocus';
import type { WheelChart } from '../../mobile/src/charts/chartTypes';

const read = (p: string) => readFileSync(`mobile/src/${p}`, 'utf8');

const chart = {
  ascendant: 100, midheaven: 10,
  planets: [
    { body: 'sun', longitude: 40, formatted: "10°00' Taurus", house: 11, retrograde: false },
    { body: 'moon', longitude: 160, formatted: "10°00' Virgo", house: 3, retrograde: false },
    { body: 'saturn', longitude: 220, formatted: "10°00' Scorpio", house: 5, retrograde: false },
  ],
  aspects: [
    { a: 'sun', b: 'moon', aspect: 'trine', orb: 0, peak: true },
    { a: 'sun', b: 'saturn', aspect: 'opposition', orb: 0, peak: true },
  ],
} as unknown as WheelChart;

test('a link opens one Center, one planet, or one transit on the chart', () => {
  assert.deepEqual(readAsk({ view: 'bodygraph', center: 'root', t: '1' }), { t: '1', view: 'bodygraph', center: 'root' });
  assert.deepEqual(readAsk({ view: 'wheel', point: 'venus', zodiac: 'sidereal', t: '2' }), { t: '2', view: 'wheel', point: 'venus', zodiac: 'sidereal', contact: undefined });
  assert.deepEqual(readAsk({ view: 'wheel', point: 'sun', transit: 'saturn', aspect: 'square', t: '3' }),
    { t: '3', view: 'wheel', point: 'sun', zodiac: 'tropical', contact: { transit: 'saturn', natal: 'sun', aspect: 'square' } });
});

test('a link it does not understand still opens the right view, and none at all changes nothing', () => {
  assert.deepEqual(readAsk({ view: 'bodygraph', center: 'elbow', t: '1' }), { t: '1', view: 'bodygraph' });
  assert.deepEqual(readAsk({ view: 'wheel', point: 'southNode', t: '1' }), { t: '1', view: 'wheel' });
  assert.equal((readAsk({ view: 'wheel', point: 'sun', transit: 'saturn', aspect: 'sideways' }) as { contact?: unknown }).contact, undefined);
  assert.equal(readAsk({}), null);
  assert.ok(Object.keys(CENTER_LABELS).every(isCenter) && isWheelPoint('ascendant'));
});

test('a transit is in effect from its first day through its last', () => {
  assert.ok(inEffect('2026-12-27', '2027-01-02', '2026-12-27') && inEffect('2026-12-01', '2026-12-27', '2026-12-27'));
  assert.ok(!inEffect('2026-12-28', '2027-01-02', '2026-12-27') && !inEffect('2026-12-01', '2026-12-26', '2026-12-27') && !inEffect(undefined, undefined, '2026-12-27'));
});

test('a slow transit 2 degrees off is drawn when a link asks for it, but never one the planet is not making', () => {
  const sky = [{ body: 'saturn' as const, longitude: 132.2, retrograde: false }];
  assert.equal(nowContacts(chart, sky).length, 0);
  const got = askedContact(chart, sky, { transit: 'saturn', natal: 'sun', aspect: 'square' });
  assert.ok(got && Math.abs(got.orb - 2.2) < 1e-6 && !got.peak);
  assert.equal(askedContact(chart, sky, { transit: 'saturn', natal: 'moon', aspect: 'square' }), null);
  assert.equal(askedContact(chart, sky, { transit: 'pluto', natal: 'sun', aspect: 'square' }), null);
});

test('lighting a planet rings it and keeps its own lines bright', () => {
  const ops = (point: 'moon' | 'saturn' | 'ascendant' | null) => buildWheelScene(chart, null, null, [], null, point).prims;
  const dim = (point: 'moon' | 'ascendant' | null) => ops(point).filter((p) => p.k === 'line' && 'op' in p && p.op === 0.12).length;
  const rings = (point: 'moon' | 'ascendant' | null) => ops(point).filter((p) => p.k === 'circle' && 'r' in p && p.r === 15).length;
  assert.deepEqual([dim(null), dim('moon'), rings(null), rings('moon')], [0, 1, 0, 1]);
  assert.ok(ops('ascendant').length === ops(null).length + 2, 'the Rising lights its own axis');
});

test('the links say where they go, and stay off anything locked or guessed', () => {
  assert.match(read('components/readings/VehicleReading.tsx'), /See it on your bodygraph/);
  const stop = read('components/readings/StoplightReading.tsx');
  assert.match(stop, /`See \$\{name\} on your wheel`/);
  assert.match(stop, /timeKnown \? <WheelLink point="ascendant"/);
  const line = read('app/(tabs)/timeline.tsx');
  assert.match(line, /open && !locked \? \(\s*<View style=\{styles\.eventLink\}>/);
  assert.match(read('components/RoadHero.tsx'), /<TransitLink/);
  const link = read('components/RoomLink.tsx');
  assert.match(link, /accessibilityRole="link"/);
  assert.doesNotMatch(link, /colors\.gold/);
});
