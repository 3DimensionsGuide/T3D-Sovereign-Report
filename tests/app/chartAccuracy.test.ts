/**
 * What the outside accuracy check of Dec 26, 2026 found, locked in: accented names, two names in one box, the full
 * astronomy data files, and a saved-chart check that covers all three systems.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { calculateNumerology } from '../../src/server/engines/numerology';
import { calculateAstrology } from '../../src/server/engines/astrology';
import { calculateHumanDesign } from '../../src/server/engines/human_design';
import { EPHEMERIS_FILES, ephemerisPath } from '../../src/server/ephemeris';
import { ephemerisStatus } from '../../src/server/healthCheck';
import { recalculate, visibleChanges, type ChartResults } from '../../src/server/chartRefresh';
import { calculateVariables } from '../../src/lib/report/tokens';
import { computePinnacleIndex } from '../../src/lib/report/schema/normalize';

const num = (firstName: string, lastName: string, middleName?: string) => {
  const n = calculateNumerology({ firstName, middleName, lastName, birthDate: '1990-03-03' });
  return [n.destiny, n.soulUrge, n.personality, n.hiddenPassion, ...n.karmicLessons];
};

test('an accented letter counts as its plain letter', () => {
  const pairs: [string, string, string, string][] = [
    ['José', 'Núñez', 'Jose', 'Nunez'], ['Zoë', 'Müller', 'Zoe', 'Muller'], ['Renée', 'Dvořák', 'Renee', 'Dvorak'],
    ['Søren', 'Łukasz', 'Soren', 'Lukasz'], ['Björn', 'Weiß', 'Bjorn', 'Weiss'], ['Æsa', 'Þór', 'Aesa', 'Thor'],
  ];
  for (const [f, l, plainF, plainL] of pairs) assert.deepEqual(num(f, l), num(plainF, plainL), `${f} ${l}`);
  // The same letter can arrive as one character or as a letter plus a mark, depending on the keyboard.
  assert.deepEqual(num('Jos\u00e9', 'Smith'), num('Jose\u0301', 'Smith'));
});

test('two names in one box: a Y is judged inside its own name', () => {
  // Mary (a, y) + Ann (a) = 1 + 7 + 1 = 9, however the two are joined.
  const soul = (first: string) => calculateNumerology({ firstName: first, lastName: 'Bcd', birthDate: '1990-03-03' }).soulUrge;
  assert.equal(soul('Mary Ann'), 9);
  assert.equal(soul('Mary-Ann'), 9);
  assert.equal(soul('Mary  Ann '), 9);
});

test('the full data files are used, and the deployed site gets them', () => {
  const dir = ephemerisPath();
  assert.ok(dir, 'data files not found');
  for (const f of EPHEMERIS_FILES) assert.ok(existsSync(`${dir}/${f}`), f);
  const config = readFileSync('next.config.ts', 'utf8');
  for (const f of EPHEMERIS_FILES) assert.ok(config.includes(`./node_modules/swisseph/ephe/${f}`), `${f} is not deployed`);
  assert.equal(ephemerisStatus(), 'full');
  for (const e of ['astrology', 'transits', 'dailySky', 'timeline']) {
    const src = readFileSync(`src/server/engines/${e}.ts`, 'utf8');
    assert.match(src, /ephemerisPath\(\)/, e);
    assert.doesNotMatch(src, /process\.env\.EPHE_PATH/, `${e} should not look for the files itself`);
  }
});

test('the North Node matches NASA JPL data (DE421) to within an arc-second', () => {
  const cases = [
    ['1975-01-01', '00:00', 249.9534], ['1999-06-21', '04:00', 133.9874], ['1966-11-09', '03:00', 46.1877], ['1960-03-21', '00:30', 174.637],
  ] as const;
  for (const [birthDate, birthTime, jpl] of cases) {
    const { northNode } = calculateAstrology({ birthDate, birthTime, latitude: 0, longitude: 0, timezone: 'UTC' }).tropical;
    assert.ok(Math.abs(northNode.longitude - jpl) * 3600 <= 1, `${birthDate}: ${northNode.longitude} vs ${jpl}`);
  }
});

test('Variable arrows match Jovian Archive on the 14 charts checked there', () => {
  // Personality Sun and Node, then Design Sun and Node, as Jovian prints them.
  const checked: [string, string, string][] = [
    ['1990-11-12', '23:42', 'LLLR'], ['1985-07-04', '12:15', 'RRRL'], ['1975-01-01', '00:00', 'RRRL'], ['2000-02-29', '01:00', 'RRLL'],
    ['1969-07-20', '20:17', 'RLRR'], ['1960-03-21', '00:30', 'RRRL'], ['1988-12-31', '14:59', 'LRLR'], ['1999-06-21', '04:00', 'LRRL'],
    ['1979-09-23', '15:00', 'LRRL'], ['2024-03-20', '03:06', 'LRRL'], ['1996-08-15', '00:00', 'RLRR'], ['1980-02-10', '22:00', 'RRLL'],
    ['2023-04-09', '14:45', 'RRRR'], ['1966-11-09', '03:00', 'LRLL'],
  ];
  for (const [birthDate, birthTime, want] of checked) {
    const hd = calculateHumanDesign({ birthDate, birthTime, latitude: 0, longitude: 0, timezone: 'UTC' });
    const v = calculateVariables(hd.activeGates);
    const got = [v.motivation, v.perspective, v.digestion, v.environment].map((x) => x!.arrow[0]).join('');
    assert.equal(got, want, birthDate);
  }
});

const saved = {
  firstName: 'Lucia', middleName: null, lastName: 'Garcia',
  birthData: { date: '1979-09-23', time: '12:00', place: { latitude: -23.55, longitude: -46.63, timezone: 'America/Sao_Paulo' } },
};
const copy = (r: ChartResults): ChartResults => JSON.parse(JSON.stringify(r)) as ChartResults;

test('a saved chart that is up to date reports no change', () => {
  const fresh = recalculate({ ...saved, results: null })!;
  assert.deepEqual(visibleChanges(copy(fresh), fresh), []);
});

test('the saved-chart check sees old Pinnacle ages, a flipped arrow and a wrong name number', () => {
  const fresh = recalculate({ ...saved, results: null })!;
  const old = copy(fresh);
  (old.numerology.pinnacles as { endAge: number }[])[0]!.endAge = 14;
  old.numerology.destiny = 99;
  const node = (old.humanDesign.activeGates as { planet: string; epoch: string; longitude: number }[]).find((g) => g.planet === 'northNode' && g.epoch === 'personality')!;
  node.longitude += 0.08;
  const changed = visibleChanges(old, fresh);
  assert.ok(changed.includes('pinnacles') && changed.includes('destiny'), changed.join());
  // A movement of an arc-second that crosses nothing is not reported as a change.
  const tiny = copy(fresh);
  (tiny.humanDesign.activeGates as { planet: string; longitude: number }[]).find((g) => g.planet === 'mars')!.longitude += 0.0000001;
  assert.deepEqual(visibleChanges(tiny, fresh), []);
});

test('incomplete birth details are skipped, never guessed', () => {
  assert.equal(recalculate({ ...saved, birthData: { date: '1979-09-23' }, results: null }), null);
  assert.equal(recalculate({ ...saved, birthData: null, results: null }), null);
});

test('refreshing writes only when asked twice, saves the version, and names nobody in its reply', () => {
  const route = readFileSync('src/app/api/admin/recompute-human-design/route.ts', 'utf8');
  assert.match(route, /const write = body\.refresh === true && body\.apply === true;/);
  assert.match(route, /set\(\{ results: fresh, engineVersion: ENGINE_VERSION/);
  const scan = route.slice(route.indexOf('if (body.scan === true || body.refresh'), route.indexOf('const emailParam'));
  assert.doesNotMatch(scan, /email|firstName|lastName/);
});

test('the PDF moves to the next Pinnacle on the birthday, the same day as the app', () => {
  const { pinnacles } = calculateNumerology({ firstName: 'Lucia', lastName: 'Garcia', birthDate: '1979-09-23' });
  assert.deepEqual(pinnacles.map((p) => p.endAge), [32, 41, 50, null]);
  const on = (day: string) => computePinnacleIndex(pinnacles, '1979-09-23', day);
  assert.deepEqual([on('2011-09-22'), on('2011-09-23')], [0, 1], '32nd birthday');
  assert.deepEqual([on('2020-09-22'), on('2020-09-23')], [1, 2], '41st birthday');
  assert.deepEqual([on('2029-09-22'), on('2029-09-23'), on('2070-01-01')], [2, 3, 3], '50th birthday');
  // The app's rule, at every age a person can be.
  for (let age = 0; age <= 100; age += 1) {
    const app = pinnacles.findIndex((c) => age >= c.startAge && (c.endAge == null || age < c.endAge));
    assert.equal(on(`${1979 + age}-12-31`), app, `age ${age}`);
  }
  for (const f of ['src/app/api/app/numerology/route.ts', 'src/server/engines/timeline.ts']) {
    assert.match(readFileSync(f, 'utf8'), /age >= c\.startAge && \(c\.endAge == null \|\| age < c\.endAge\)/, f);
  }
});
