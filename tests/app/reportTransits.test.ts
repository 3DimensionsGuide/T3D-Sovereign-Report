import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateAstrology } from '../../src/server/engines/astrology';
import { calculateActiveTransits, getUpcomingTransits } from '../../src/server/engines/transits';
import { buildReportData } from '../../src/lib/report/schema/buildReportData';

const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const births = [
  { birthDate: '1992-04-16', birthTime: '11:33', latitude: 45.5234, longitude: -122.6762, timezone: 'America/Los_Angeles' },
  { birthDate: '1975-11-02', birthTime: '04:10', latitude: 51.5072, longitude: -0.1276, timezone: 'Europe/London' },
  { birthDate: '2001-07-23', birthTime: '22:45', latitude: -33.8688, longitude: 151.2093, timezone: 'Australia/Sydney' },
];

/** The report's data for a chart as it is stored: through JSON, the way the database returns it. */
function reportFor(birth: (typeof births)[number], change?: (tropical: { houses?: unknown }) => void) {
  const astrology = JSON.parse(JSON.stringify(calculateAstrology(birth)));
  change?.(astrology.tropical);
  return buildReportData({
    id: 1, firstName: 'Test', lastName: 'Person',
    birthData: { date: birth.birthDate, time: birth.birthTime, place: { city: 'X', country: 'Y', latitude: birth.latitude, longitude: birth.longitude, timezone: birth.timezone } },
    results: { astrology, numerology: {}, humanDesign: {} },
  } as unknown as Parameters<typeof buildReportData>[0]);
}

test('the report uses the real degree of the Sun, Moon and Ascendant', () => {
  for (const birth of births) {
    const chart = calculateAstrology(birth).tropical;
    const report = reportFor(birth);
    assert.equal(report.tropicalSunLongitude, chart.sun.longitude);
    assert.equal(report.tropicalMoonLongitude, chart.moon.longitude);
    assert.equal(report.tropicalAscLongitude, chart.houses.ascendant);
    assert.equal(SIGNS[Math.floor(report.tropicalAscLongitude! / 30)], report.risingSign);
  }
});

test('a transit to the Ascendant is possible for that Ascendant', () => {
  const report = reportFor(births[0]);
  const points = { sunLongitude: report.tropicalSunLongitude, moonLongitude: report.tropicalMoonLongitude, ascLongitude: report.tropicalAscLongitude, ascSign: 'Cancer' as const };
  const day = new Date('2026-12-29T12:00:00Z');
  const hits = calculateActiveTransits(points, day);
  assert.ok(hits.some((h) => h.natalTarget === 'sun' && h.transitingPlanet === 'jupiter' && h.aspect === 'trine'));
  // Neptune was in Aries that day. The old report called it "conjunct" a Cancer Ascendant.
  assert.ok(!hits.some((h) => h.natalTarget === 'ascendant' && h.transitingPlanet === 'neptune'));
});

test('a record with no Ascendant gets no Ascendant transits', () => {
  const report = reportFor(births[0], (tropical) => { delete tropical.houses; });
  assert.equal(report.tropicalAscLongitude, null);
  const points = { sunLongitude: 27, moonLongitude: 201, ascLongitude: null, ascSign: 'Cancer' as const };
  const day = new Date('2026-12-29T12:00:00Z');
  assert.ok(calculateActiveTransits(points, day).every((h) => h.natalTarget !== 'ascendant'));
  assert.ok(getUpcomingTransits(points, day, 4).every((h) => h.natalTarget !== 'ascendant'));
});
