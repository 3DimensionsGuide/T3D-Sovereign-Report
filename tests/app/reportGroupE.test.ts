/**
 * Report audit, group E (December 30, 2026): pages people use. Boxes you can type in, a Navigation Card the size of a phone,
 * the Dual Vehicle page in Advanced, and no page that repeats another. Never import a report page here: the PDF package does
 * not load in a plain test run.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { dualVehicleGuide } from '../../src/lib/app/dualVehicle';
import { CARD, navigationCard } from '../../src/lib/report/shared/navCard';
import { TYPE_CONTENT } from '../../src/lib/report/section3/hd-content';
import { LIFE_PATH_CONTENT } from '../../src/lib/report/section4/road-content';
import type { ReportData } from '../../src/lib/report/tokens';

const R = 'src/lib/report';
const read = (p: string) => readFileSync(join(R, p), 'utf8');
const files = (d: string): string[] => readdirSync(d).flatMap((n) => {
  const p = join(d, n);
  return statSync(p).isDirectory() ? files(p) : p.endsWith('.tsx') ? [p] : [];
});

const reader = {
  firstName: 'Maya', lastName: 'Rivers', hdType: 'Generator', hdAuthority: 'Sacral', hdProfile: '1/3', hdStrategy: 'Wait to respond',
  lifePath: 5, lifePathDisplay: '14/5', personalYear: 3, pinnacles: [{ number: 11 }, { number: 1 }], challenges: [3, 4], currentPinnacleIndex: 1,
  sunSign: 'Aries', moonSign: 'Libra', risingSign: 'Cancer', siderealSun: "3° 12' Aries", siderealMoon: "27° 44' Virgo", siderealAsc: "28° 51' Gemini",
} as unknown as ReportData;

test('every writing page has boxes to type in, and only WriteBox makes them', () => {
  for (const p of ['section2/Page9SevenDay.tsx', 'section3/Page17VehiclePractice.tsx', 'section4/Pages23to25.tsx', 'section5/Page33TwoSkyFieldPractice.tsx', 'section7/Pages41to42.tsx']) assert.match(read(p), /<WriteBox /, p);
  const names: string[] = [];
  for (const f of files(R)) {
    const src = readFileSync(f, 'utf8');
    if (!f.endsWith('WriteBox.tsx')) assert.doesNotMatch(src, /<TextInput/, `${f}: use WriteBox, which sets a font that has every letter`);
    for (const m of src.matchAll(/<WriteBox[^>]*? name=(?:"([^"]+)"|\{`([^`]+)`\})/g)) names.push((m[1] ?? m[2])!);
  }
  assert.ok(names.length >= 8);
  assert.equal(new Set(names).size, names.length, 'two boxes with one name would fill in together');
  for (const n of names) assert.doesNotMatch(n.replace(/\$\{[^}]*\}/g, ''), /\./, `${n}: a full stop splits a field name in two`);
  const box = read('shared/WriteBox.tsx');
  assert.ok(box.indexOf('<Canvas') < box.indexOf('<TextInput'), 'the font is set before the field is made');
  assert.match(box, /font\('Helvetica'\)/);
});

test('the Navigation Card is one phone screen and runs Stoplight, Road, then the Vehicle decides', () => {
  assert.ok(CARD.width <= 400 && CARD.height / CARD.width > 2);
  const c = navigationCard(reader);
  assert.deepEqual(c.decide.map((d) => d.lens), ['stoplight', 'road', 'vehicle']);
  assert.match(c.decide[2]!.name, /decides/);
  assert.equal(c.decide[2]!.says, 'What does your gut say right now?');
  assert.deepEqual(c.road.facts, [['Personal Year', '3'], ['Pinnacle', '1'], ['Challenge', '4']]);
  assert.deepEqual(c.stoplight.skies[1]!.facts, [['Sun', 'Aries'], ['Moon', 'Virgo'], ['Rising', 'Gemini']]);
  assert.deepEqual(navigationCard({ ...reader, risingSign: '—' }).stoplight.skies.map((s) => s.facts[2]![1]), ['Needs time', 'Needs time']);
});

test('nothing on the card is cut off mid-sentence, for any Type or Life Path', () => {
  for (const hdType of Object.keys(TYPE_CONTENT)) for (const lifePath of Object.keys(LIFE_PATH_CONTENT).map(Number)) {
    for (const w of navigationCard({ ...reader, hdType, lifePath }).watch) {
      assert.match(w, /[a-z0-9]\.$/i, w);
      assert.doesNotMatch(w, /—|…|\.\.|undefined/, w);
      assert.ok(w.length < 150, w);
    }
  }
});

test('the Advanced Report has the Dual Vehicle page, in the wording approved for the app', () => {
  const gen = read('advancedSovereignReportGenerator.ts');
  assert.match(gen, /Page08Variables[^\n]*\n\s*\.\.\.\(cosmic \? \[React\.createElement\(Page08bTwoVehicles/, 'and leaves it out for a chart without its two moments');
  const sides = [{ type: 'Generator', authority: 'Sacral' }, { type: 'Projector', authority: 'Splenic' }] as const;
  const app = dualVehicleGuide(...sides);
  const report = dualVehicleGuide(...sides, 'report');
  assert.deepEqual(report.steps, app.steps);
  assert.equal(report.balance, app.balance);
  assert.match(app.about, /The rest of the app uses your Earthly Vehicle\.$/);
  assert.equal(report.about, app.about.replace('rest of the app', 'rest of the report'));
  assert.match(read('sovereign/ContentsPage.tsx'), /your two vehicles/);
});

test('a reading is printed once', () => {
  assert.doesNotMatch(read('section3/Page16Friction.tsx'), /reset\.instruction/, 'the practice is on the Authority page and the practice page');
  assert.doesNotMatch(read('advanced/vehicle/Page07GodheadLightShadow.tsx'), /The Gate Behind This Reading/, 'the gate is on the page before');
  assert.match(read('advanced/road/Page07Challenges.tsx'), /before === -1/, 'a Challenge that comes back is not read twice');
  assert.equal(read('section7/Pages41to42.tsx').match(/One week\. One practice\./g)?.length, 1);
});
