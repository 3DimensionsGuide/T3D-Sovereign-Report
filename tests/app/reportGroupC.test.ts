/**
 * Report audit, group C (December 30, 2026): every report opens with the app's glass, says what is inside, and gives the
 * reader their own results by page 3. Never import a report page here: the PDF package does not load in a plain test run.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { glance } from '../../src/lib/report/shared/glance';
import { SECTION } from '../../src/lib/report/shared/sections';
import type { ReportData } from '../../src/lib/report/tokens';

const R = 'src/lib/report';
const read = (p: string) => readFileSync(join(R, p), 'utf8');
const files = (d: string): string[] => readdirSync(d).flatMap((n) => {
  const p = join(d, n);
  return statSync(p).isDirectory() ? files(p) : p.endsWith('.tsx') ? [p] : [];
});

const reader = {
  firstName: 'Maya', hdType: 'Generator', hdAuthority: 'Sacral', hdProfile: '1/3', hdStrategy: 'Wait to respond',
  hdDefinedCenters: ['Sacral', 'Root'], hdChannels: [{ name: 'x', gates: [3, 60], activatedBy: '', fromCenter: 'Sacral', toCenter: 'Root' }],
  hdActiveGates: [{ gate: 3 }, { gate: 60 }, { gate: 3 }],
  lifePath: 5, lifePathDisplay: '14/5', personalYear: 3, birthdayDisplay: '16/7', attitudeDisplay: '11', hasFullName: true, destiny: 6, soulUrge: 9, personality: 6,
  pinnacles: [{ number: 1 }, { number: 8 }], challenges: [4, 2], currentPinnacleIndex: 1,
  sunSign: 'Aries', moonSign: 'Libra', risingSign: 'Cancer', siderealSun: "3° 12' Aries", siderealMoon: "27° 44' Virgo", siderealAsc: "28° 51' Gemini",
  tropicalMercury: 'Aries', tropicalVenus: 'Aries', tropicalMars: 'Pisces',
} as unknown as ReportData;

test('cover, contents, results: the first three pages of every report', () => {
  assert.match(read('SovereignReport.tsx'), /<Page1Cover [^\n]*\n\s*<ContentsPage [^\n]*\n\s*<PageGlance /);
  const adv = read('advancedSovereignReportGenerator.ts');
  assert.match(adv, /createElement\(Page1Cover, [^\n]*title: 'The T3D Advanced Report'[^\n]*\n\s*React\.createElement\(ContentsPage, [^\n]*report: 'advanced'[^\n]*\n\s*React\.createElement\(PageGlance, [^\n]*depth: 'advanced'[^\n]*\n\s*\.\.\.pages/);
  assert.match(adv, /title: `T3D Advanced Report/, 'the PDF has a title');
});

test('the results page gives each lens one answer and five facts, for the right Pinnacle', () => {
  for (const depth of ['base', 'advanced'] as const) {
    const g = glance(reader, depth);
    assert.deepEqual(g.map((l) => l.lens), ['vehicle', 'road', 'stoplight']);
    assert.deepEqual(g.map((l) => l.answer), ['Generator', 'Life Path 14/5', 'Aries Sun']);
    for (const l of g) { assert.equal(l.rows.length, 5); for (const [, v] of l.rows) assert.ok(v && !/undefined|NaN/.test(v), v); }
    const road = Object.fromEntries(g[1]!.rows);
    assert.equal(road['Current Pinnacle'], '8');
    assert.equal(road['Current Challenge'], '2');
  }
  assert.equal(Object.fromEntries(glance(reader)[2]!.rows)['Sidereal Moon'], 'Virgo');
  assert.equal(Object.fromEntries(glance(reader, 'advanced')[0]!.rows).Gates, '2', 'a gate lit twice counts once');
});

test('without a birth time the results page says so instead of naming a Rising sign', () => {
  const g = glance({ ...reader, risingSign: '—', siderealAsc: '—' });
  const sky = Object.fromEntries(g[2]!.rows);
  assert.equal(sky.Rising, 'Needs birth time');
  assert.equal(sky['Sidereal Rising'], 'Needs birth time');
  assert.match(read('section1/PageGlance.tsx'), /No birth time was given/);
});

test('the results page ends on the decision order: Stoplight, Road, then your Authority decides', () => {
  assert.match(read('section1/PageGlance.tsx'), /notice the Stoplight, place it on the Road,\{'\\n'\}then let your Authority decide/);
});

test('every contents line leads to a real page, and every glass scene is in the repo and named in full', () => {
  const pages = files(R).map((f) => readFileSync(f, 'utf8')).join('\n');
  const contents = read('sovereign/ContentsPage.tsx');
  for (const [, key] of contents.matchAll(/key: '(\w+)'/g)) assert.ok(pages.includes(`id={SECTION.${key}.id}`), key);
  assert.equal(new Set(Object.values(SECTION).map((s) => s.id)).size, Object.keys(SECTION).length);
  const art = [...read('shared/PageComponents.tsx').matchAll(/'(src\/lib\/report\/assets\/glass\/\w+\.jpg)'/g)].map((m) => m[1]!);
  assert.equal(art.length, 6);
  for (const f of art) { assert.ok(existsSync(f), f); assert.ok(statSync(f).size < 260_000, `${f} is too heavy`); }
  assert.match(readFileSync('next.config.ts', 'utf8'), /assets\/\*\*\/\*\.jpg/, 'and is shipped with the site');
});

test('the report is called the Advanced Report everywhere a reader sees it', () => {
  for (const f of files(R)) assert.doesNotMatch(readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''), /Advanced Sovereign Report/, f);
});
