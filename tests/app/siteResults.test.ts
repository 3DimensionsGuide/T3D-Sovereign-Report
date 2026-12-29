/**
 * The website's results page (Dec 29, 2026): the same glass and the same words as the app, prepared on the server.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { ALL_CHANNEL_PAIRS } from '../../mobile/src/charts/bodygraph';
import { CURVED_CHANNELS, GATE_ANCHORS as APP_ANCHORS } from '../../mobile/src/charts/bodygraphLayout';
import * as app from '../../mobile/src/lib/opener';
import * as glass from '../../src/lib/app/glassChart';
import * as words from '../../src/lib/app/openerWords';
import { buildResultSummary } from '../../src/lib/app/resultSummary';
import { LIFE_PATH_CONTENT } from '../../src/lib/report/section4/road-content';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');

const at = (longitude: number) => ({ longitude });
const chart = (sun: number, moon: number, ascendant: number) => ({ sun: at(sun), moon: at(moon), houses: { ascendant } });
type Input = Parameters<typeof buildResultSummary>[0];
const maya = (over: Partial<Input> = {}): Input => ({
  humanDesign: {
    type: 'Generator', authority: 'Sacral', profile: '1/3', definedCenters: ['ajna', 'throat', 'sacral', 'root', 'spleen'],
    activeChannels: [{ gates: [11, 56] }, { gates: [60, 3] }, { gates: [54, 32] }],
  } as unknown as Input['humanDesign'],
  strategy: 'To Respond',
  numerology: { lifePath: 5, destiny: 6, personality: 6, soulUrge: 9, hiddenPassion: 1, karmicLessons: [2, 6, 8] },
  lifePathDisplay: '14/5',
  astrology: { tropical: chart(27, 201.5, 112.62), sidereal: chart(3.25, 177.7, 88.87), julianDay: 0 } as unknown as Input['astrology'],
  birthTimeKnown: true,
  ...over,
});

test('the site and the app say the same words and draw the same glass', () => {
  assert.deepEqual(words.TYPE_LINE, app.TYPE_LINE);
  assert.deepEqual(words.SIGN_LINE, app.SIGN_LINE);
  assert.deepEqual(glass.LIT_CENTER, app.LIT_CENTER);
  assert.deepEqual(glass.LIGHT_ORDER, app.LIGHT_ORDER);
  assert.deepEqual(glass.GATE_ANCHORS, APP_ANCHORS);
  assert.deepEqual([glass.GLASS_W, glass.GLASS_H], [app.OPENER_W, app.OPENER_H]);
  for (const [a, b] of ALL_CHANNEL_PAIRS) {
    assert.equal(glass.channelPath(a, b), app.channelPath([a, b], APP_ANCHORS, CURVED_CHANNELS), `${a}-${b}`);
    assert.equal(glass.channelPath(b, a), glass.channelPath(a, b));
  }
  for (const [n, d] of [[5, '14/5'], [11, '11'], [5, '14/6'], [5, null]] as const) assert.equal(words.lifePathLabel(n, d), app.lifePathLabel(n, d));
});

test('there is a picture for every Center, Life Path and Sun sign, the same file the app uses', () => {
  const names = ['body', ...glass.LIGHT_ORDER.map((c) => `lit-${c}`), ...Object.keys(LIFE_PATH_CONTENT).map((n) => `n${n}`), ...Object.keys(words.SIGN_LINE).map((s) => s.toLowerCase())];
  for (const n of names) {
    const here = new URL(`../../public/glass/${n}.webp`, import.meta.url);
    assert.ok(existsSync(here), n);
    assert.ok(readFileSync(here).equals(readFileSync(new URL(`../../mobile/assets/images/openers/${n}.webp`, import.meta.url))), `${n} matches the app`);
  }
});

test("Maya's page: names, lines and lit parts", () => {
  const s = buildResultSummary(maya());
  assert.deepEqual([s.vehicle.title, s.vehicle.line], ['Generator', 'Wait for life to offer something.']);
  assert.deepEqual([s.road.title, s.road.line, s.road.number], ['Life Path 14/5', 'The Explorer. The 5 moves.', 5]);
  assert.deepEqual([s.stoplight.title, s.stoplight.sign], ['Sun in Aries', 'Aries']);
  assert.deepEqual(s.vehicle.centers, ['root', 'sacral', 'spleen', 'throat', 'ajna'], 'from the ground up');
  assert.equal(s.vehicle.channels.length, 3);
  assert.equal(s.vehicle.more[1]!.value, '11-56, 3-60, 32-54');
  assert.deepEqual(s.stoplight.rows.map((r) => r.value), ['Libra', 'Cancer', 'Aries']);
  assert.equal(s.stoplight.more[0]!.value, "27°00' Aries");
  assert.equal(s.timeNote, null);
});

test('every value says what it means', () => {
  const s = buildResultSummary(maya());
  for (const d of [s.vehicle, s.road, s.stoplight]) {
    assert.equal(d.rows.length, 3);
    for (const r of [...d.rows, ...d.more]) assert.match(r.about, /^[A-Z].+\.$/, r.label);
  }
});

test('without a birth time nothing is stated that needs one', () => {
  const s = buildResultSummary(maya({ birthTimeKnown: false }));
  const all = [...s.stoplight.rows, ...s.stoplight.more];
  assert.equal(all.find((r) => r.label === 'Rising')!.value, 'Needs your birth time');
  assert.ok(!all.some((r) => /Cancer|Gemini/.test(r.value)), 'no Rising sign anywhere');
  assert.match(s.timeNote!, /worked out from noon/);
});

test('a chart with nothing defined, no lessons and a master number still reads well', () => {
  const s = buildResultSummary(maya({
    humanDesign: { type: 'Reflector', authority: 'Lunar', profile: '4/6', definedCenters: [], activeChannels: [] } as unknown as Input['humanDesign'],
    numerology: { lifePath: 22, destiny: 11, personality: 2, soulUrge: 9, hiddenPassion: 1, karmicLessons: [] }, lifePathDisplay: '22',
  }));
  assert.deepEqual([s.vehicle.more[0]!.value, s.vehicle.more[1]!.value, s.road.more[1]!.value], ['None', 'None', 'None']);
  assert.equal(s.road.title, 'Life Path 22');
  for (const c of Object.values(LIFE_PATH_CONTENT)) {
    const line = words.firstSentence(c.plain);
    assert.ok(line.length > 10 && line.length < 140, `${c.number}: ${line}`);
  }
});

test('the page opens at its title, keeps what was typed, and the app is not sent the page', () => {
  const stage = read('src/components/calculator/CalculatorStage.tsx');
  assert.match(stage, /scrollIntoView\(\{ block: 'start'/);
  assert.match(stage, /getElementById\('results-title'\)\?\.focus/);
  assert.match(stage, /<div hidden=\{shown\}>\{children\}<\/div>/);
  assert.match(read('src/app/page.tsx'), /<CalculatorStage>/);
  assert.match(read('src/app/api/calculate-t3d/route.ts'), /body\.wantSession === true \? null : buildResultSummary/);
  const page = read('src/components/calculator/ResultsDashboard.tsx');
  assert.equal(page.match(/onClick=\{reset\}/g)!.length, 1, 'one way to start again');
  assert.doesNotMatch(page, /style=\{\{|flash-/);
});

test('someone already on the list is emailed their pages, and never handed a link that was not proved', () => {
  const send = read('src/app/api/email-optin/send/route.ts');
  assert.match(send, /result === 'already-opted-in' && body\.wantPages === true/);
  assert.match(send, /sendSampleChartEmail\(\{ to: lead\.email/);
  assert.doesNotMatch(send, /json\([^)]*url/i);
});
