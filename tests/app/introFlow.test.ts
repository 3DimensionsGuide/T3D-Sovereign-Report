/**
 * The first launch (Dec 27, 2026): one dial, built from each answer, opened into the three readings, and turned into
 * Today's lamp. The rules are tested here; how it feels has to be judged on a phone.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import {
  clockAngle, dialSpot, engraving, engravedLetters, introOrder, isGlass, isTooYoung, lampSpot, nearestTurn, sceneAfter, sceneBefore,
  stepOf, sunLongitude, toDateString, toTimeString,
} from '../../mobile/src/lib/intro';
import { roadBlades, roadTurn, sigilGeometry, sunStone, type SigilChart } from '../../mobile/src/lib/sigil';

const read = (p: string) => readFileSync(`mobile/src/${p}`, 'utf8');
const flow = read('components/intro/IntroFlow.tsx');
const place = read('components/intro/PlaceSearch.tsx');
const dial = read('components/intro/IntroDial.tsx');
const keep = read('app/keep-chart.tsx');

test('someone new starts with the date; someone whose date is known starts with the name and can still change it', () => {
  assert.deepEqual(introOrder(false), ['date', 'look', 'name', 'time', 'place', 'set']);
  assert.deepEqual(introOrder(true), ['name', 'date', 'time', 'place', 'set']);
  assert.equal(sceneAfter('name', false), 'time');
  assert.equal(sceneAfter('name', true), 'date');
  assert.equal(sceneBefore('date', false), null);
  assert.equal(sceneBefore('place', true), 'time');
  assert.equal(sceneBefore('set', false), null, 'no way back while the chart is being made');
  assert.ok(isGlass('road') && !isGlass('triad'));
});

test('the steps are counted in words, and the first look is not one of them', () => {
  assert.deepEqual(stepOf('date', false), { at: 1, of: 4 });
  assert.deepEqual(stepOf('place', false), { at: 4, of: 4 });
  assert.equal(stepOf('look', false), null);
  assert.match(flow, /Step \$\{step\.at\} of \$\{step\.of\}/);
});

test('nobody under 13 gets past the birth date', () => {
  const today = new Date(2026, 11, 27);
  assert.equal(isTooYoung(new Date(2013, 11, 27), today), false);
  assert.equal(isTooYoung(new Date(2013, 11, 28), today), true);
  assert.match(flow, /if \(isTooYoung\(birthDate, today\)\) \{ fail\(/);
});

test('a date and a time are never saved unless a wheel was turned', () => {
  assert.match(flow, /return from && [^;]*: null;/);
  assert.match(flow, /disabled=\{!birthDate\}/);
  assert.match(flow, /disabled=\{timeKnown && !birthTime\}/);
  assert.match(flow, /birthTime: timeKnown && birthTime \? toTimeString\(birthTime\) : '12:00'/);
  assert.match(flow, /birthTimeKnown: timeKnown && birthTime !== null/);
  assert.match(flow, /I don’t know my birth time/);
  assert.equal(toDateString(new Date(1990, 2, 3, 23, 59)), '1990-03-03');
  assert.equal(toTimeString(new Date(2000, 0, 1, 2, 1)), '02:01');
});

test('the light on the rim points at the hour and takes the short way round', () => {
  assert.equal(clockAngle(0, 0), 0);
  assert.equal(clockAngle(15, 30), 105);
  assert.equal(nearestTurn(350, 10), 370);
  assert.equal(nearestTurn(10, 350), -10);
  assert.equal(nearestTurn(725, 10), 730);
});

test('any name fits the ring', () => {
  assert.deepEqual(engraving('Tyler', ' ', 'Reed '), { text: 'TYLER · REED', size: 10.5 });
  const long = engraving('Bartholomew Alexander', 'Christopher James', 'Montgomery-Fitzgerald Worthington');
  assert.ok(long.size < 8 && long.size > 3);
  const at = engravedLetters(long.text, long.size).map((l) => l.angle);
  assert.ok(at[0]! > -151 && at[at.length - 1]! < 151, 'it never meets itself at the bottom');
  assert.ok(Math.abs(at[0]! + at[at.length - 1]!) < 4, 'it is centered at the top');
  assert.ok(at.every((a, i) => i === 0 || a > at[i - 1]!));
  assert.ok(engravedLetters('\u00c9LO\u00cfSE', 10.5).length === 6);
  assert.equal(engraving('', '', '').text, '');
});

test('the dial uses the room it has, and stays large with only its top showing when there is little', () => {
  assert.deepEqual(dialSpot(393, 63, 500), { size: 393, centerY: 313 });
  assert.equal(dialSpot(393, 63, 300).size, 324);
  const tight = dialSpot(393, 63, 120);
  assert.equal(tight.size, 330);
  assert.ok(tight.centerY - tight.size * 0.45 >= 63, 'its top edge clears the clock');
  const lamp = lampSpot(390);
  assert.ok(lamp.centerY > 200 && lamp.centerY < 260 && lamp.size > 300 && lamp.size < 390);
});

test('what lands from the birth date is what the finished Sigil keeps', () => {
  const chart: SigilChart = {
    astrology: { tropicalSun: { sign: 'Pisces', degreeInSign: 12, minuteInSign: 20 }, tropicalMoon: { sign: 'Gemini', degreeInSign: 3, minuteInSign: 0 }, tropicalAscendant: 250 },
    numerology: { lifePath: 7, destiny: 5 }, humanDesign: { type: 'Manifesting Generator', profile: '2/4' },
  };
  const done = sigilGeometry(chart, true);
  assert.deepEqual(done.triangles, roadBlades(7, roadTurn(5)));
  assert.equal(roadBlades(7, 0).length, done.triangles.length);
  const early = sunStone(sunLongitude('Pisces', 12)).at;
  assert.ok(Math.hypot(early.x - done.planets[0]!.at.x, early.y - done.planets[0]!.at.y) < 0.5, 'the stone barely moves');
  assert.equal(sunLongitude('Pisces', undefined), 344.5, 'an older server still gets a stone, mid-sign');
  assert.match(read('components/Sigil.tsx'), /<Gem geometry=\{g\}/);
  assert.match(dial, /<Gem geometry=\{geometry\}/);
});

test('one tap on a city settles the place, its time zone and its parts', () => {
  assert.match(place, /onPress=\{\(\) => \{ select\(\); onChoose\(p\); \}\}/);
  assert.match(place, /\{zoneName\(p\.timezone\)\}/);
  assert.match(flow, /city: chosen\.city,\s+state: chosen\.region \?\? undefined,\s+country: chosen\.country,/);
  assert.match(flow, /timezone: chosen\.timezone/);
  assert.match(place, /No match yet\./);
});

test('if the calculation fails the person is back at the place, with everything still filled in', () => {
  assert.match(flow, /catch \(e\) \{\s+setScene\('place'\);\s+fail\(/);
});

test('Reduce Motion gets a still version of everything', () => {
  assert.match(dial, /useTilt\(focused && !reduce && !leaving\)/);
  assert.match(flow, /if \(reduce\) \{ router\.replace\('\/today'\); return; \}/);
  assert.match(read('components/intro/IntroGlass.tsx'), /reduce \? 1 : 0\.02/);
});

test('every scene is announced, and headings are marked', () => {
  assert.match(flow, /announceForAccessibility\(heading\)/);
  assert.match(flow, /if \(spoken\.current === heading\) return;/);
  assert.match(flow, /accessibilityRole="header"/);
  assert.match(read('components/intro/RowField.tsx'), /accessibilityLabel=\{label\}/);
  assert.match(flow, /accessibilityElementsHidden=\{onGlass\}/);
});

test('text is 13 points or more and every control is at least 48 points tall', () => {
  for (const f of [...readdirSync('mobile/src/components/intro').map((n) => `components/intro/${n}`), 'app/keep-chart.tsx', 'components/KeepChartCard.tsx']) {
    const s = read(f);
    for (const m of s.matchAll(/fontSize: (\d+)/g)) assert.ok(Number(m[1]) >= 13, `${f}: ${m[0]}`);
    for (const m of s.matchAll(/minHeight: (\d+)/g)) assert.ok(Number(m[1]) >= 48, `${f}: ${m[0]}`);
  }
});

test('the age, privacy and disclaimer lines are still in the first launch', () => {
  assert.match(flow, /For people 13 and older/);
  assert.match(flow, /3dimensions\.guide\/privacy/);
  assert.match(flow, /not medical, legal or financial advice/);
  assert.match(flow, /saved on this phone and our server/);
});

test('email is never asked for in the first launch: it waits in My Chart and after sharing', () => {
  assert.doesNotMatch(flow, /attachEmail|textContentType="emailAddress"/);
  assert.match(read('app/(tabs)/chart.tsx'), /<KeepChartCard \/>/);
  assert.match(read('app/share-card.tsx'), /\{shared \? <KeepChartCard \/> : null\}/);
  assert.match(read('components/KeepChartCard.tsx'), /!s\.profile\.email\?\.trim\(\)/);
  assert.match(keep, /attachEmail\(address, optIn\)/);
  assert.match(keep, /label="Not now"/);
  // Someone who had already asked for emails still gets to type their code.
  assert.match(flow, /pathname: '\/keep-chart', params: \{ code: notice \}/);
});

test('the old steps are gone', () => {
  for (const f of ['components/CalculatingView.tsx', 'components/RevealView.tsx', 'lib/reveal.ts']) assert.equal(existsSync(`mobile/src/${f}`), false, f);
});

test('the first launch uses only the movement tools the rest of the app already runs on', () => {
  // The first build closed the app on the phone with no message. These were new to it, so they stay out until each is tried alone.
  for (const f of ['IntroFlow.tsx', 'IntroDial.tsx', 'IntroGlass.tsx', 'useTilt.ts']) {
    assert.doesNotMatch(read(`components/intro/${f}`), /useAnimatedSensor|useFrameCallback|runOnJS|TextPath|exiting=|transformOrigin/, f);
  }
});

test('the dial is drawn at its real size once it stops, and the centers are asked for before the glass opens', () => {
  assert.match(dial, /width: drawn\.value,\s+height: drawn\.value/);
  assert.match(dial, /scale: size\.value \/ drawn\.value/);
  assert.match(flow, /useChartData\(chart\?\.leadId\)/);
});
