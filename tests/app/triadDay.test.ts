/** Sixty days on the Timeline against the Today screen, day by day, on real charts. Needs the astronomy library. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateAstrology } from '../../src/server/engines/astrology';
import { calculateHumanDesign } from '../../src/server/engines/human_design';
import { middayOf, signalsFor, triadAt, type TriadPerson } from '../../src/server/triadDay';

function person(birthDate: string, birthTime: string, latitude: number, longitude: number, timezone: string): TriadPerson {
  const birth = { birthDate, birthTime, latitude, longitude, timezone };
  const t = calculateAstrology(birth).tropical;
  return {
    birthDate,
    humanDesign: calculateHumanDesign(birth),
    natal: {
      sun: t.sun.longitude, moon: t.moon.longitude, mercury: t.mercury.longitude, venus: t.venus.longitude, mars: t.mars.longitude,
      jupiter: t.jupiter.longitude, saturn: t.saturn.longitude, ascendant: t.houses.ascendant, midheaven: t.houses.mc,
    },
  };
}
const MAYA = person('1992-04-16', '11:33', 45.5234, -122.6762, 'America/Los_Angeles');
const days = (from: string, n: number) => Array.from({ length: n }, (_, i) => new Date(Date.parse(`${from}T00:00:00Z`) + i * 86_400_000).toISOString().slice(0, 10));

test('every day on the Timeline reads exactly as Today reads it', () => {
  const people = [MAYA, person('1975-08-02', '03:10', 40.7, -74, 'America/New_York'), person('2001-11-21', '18:45', 51.5, -0.1, 'Europe/London')];
  const now = new Date('2026-12-29T17:41:00Z');
  for (const p of people) {
    const dates = days('2026-12-29', 60);
    const strip = signalsFor(p, dates, 'America/Los_Angeles', 480, now);
    assert.equal(strip.length, 60);
    strip.forEach((d, i) => {
      assert.equal(d.date, dates[i]);
      // Today sends the phone's own midday for a later day, and nothing for the live one.
      const at = i === 0 ? now : new Date(`${dates[i]}T12:00:00-08:00`);
      assert.deepEqual(d.signal, triadAt(p, dates[i]!, at, i === 0 ? 'today' : 'this day').signal, dates[i]);
    });
  }
});

test('the day that started this: December 30 is Slow for Maya, because her Road says Pause', () => {
  const [, d] = signalsFor(MAYA, ['2026-12-29', '2026-12-30'], 'America/Los_Angeles', 480, new Date('2026-12-29T17:41:00Z'));
  assert.deepEqual([d!.signal.overall.state, d!.signal.vehicle!.state, d!.signal.road.state, d!.signal.stoplight.state], ['slow', 'go', 'pause', 'go']);
});

test('midday stays midday when the clocks change, and works without a zone name', () => {
  assert.equal(middayOf('2027-03-13', 'America/Los_Angeles', 480).toISOString(), '2027-03-13T20:00:00.000Z');
  assert.equal(middayOf('2027-03-14', 'America/Los_Angeles', 480).toISOString(), '2027-03-14T19:00:00.000Z');
  assert.equal(middayOf('2027-03-14', null, 480).toISOString(), '2027-03-14T20:00:00.000Z');
  assert.equal(middayOf('2027-03-14', 'Not/AZone', -330).toISOString(), '2027-03-14T06:30:00.000Z');
});
