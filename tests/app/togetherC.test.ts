/**
 * Together, group C: running text uses the first name, Sky titles pair the two planets, the extra
 * "not a verdict" lines are trimmed, and the Spleen note says who the open person feels settled around.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildCenterEffects, buildHouseOverlays, type CenterKnowledge } from '../../src/lib/app/relationshipExtras';
import { buildConnections, buildNumberPair, buildSynastry } from '../../src/lib/app/relationshipPieces';
import type { ChartData } from '../../src/server/engines/types';

const labels = { you: 'You', them: 'Nikea' };
const known = { you: true, them: true };
const ck = (centers: string[]): CenterKnowledge => ({ sure: new Set(centers), possible: new Set(centers) });
const gk = (gates: number[]) => ({ sure: new Set(gates), possible: new Set(gates) });

test('the server uses the first word of the saved name inside sentences', () => {
  const src = readFileSync('src/server/togetherCompute.ts', 'utf8');
  assert.match(src, /const themName = firstWordOf\(them\.label\)/);
  assert.match(src, /const labels = \{ you: 'You', them: themName \}/);
  assert.match(src, /partnerLabel: themName,/);
});

test('the Spleen note says the open person feels settled around the other one', () => {
  const spleen = (you: string[], them: string[]) =>
    buildCenterEffects(ck(you), ck(them), labels, known).items.find((i) => i.center === 'Spleen')!.feels;
  assert.equal(spleen(['spleen'], []), 'Nikea tends to feel more secure and settled around you.');
  assert.equal(spleen([], ['spleen']), 'You tend to feel more secure and settled around Nikea.');
});

test('Sky titles pair the two planets with "and"', () => {
  const pos = (lon: number) => ({ longitude: lon });
  const chart = (lons: Record<string, number>) => {
    const base = { sun: 0, moon: 0, mercury: 0, venus: 0, mars: 0, jupiter: 0, saturn: 0, ...lons };
    return Object.fromEntries(Object.entries(base).map(([k, v]) => [k, pos(v)])) as unknown as ChartData;
  };
  const r = buildSynastry(chart({ sun: 10, moon: 200, venus: 300, mars: 150 }), chart({ sun: 12, moon: 250, venus: 40, mars: 90, jupiter: 11 }), labels, known);
  assert.ok(r.items.length > 0);
  for (const i of r.items) {
    assert.match(i.line, /^Your \w+ and Nikea's \w+$/);
    assert.doesNotMatch(i.line, /conjunction|square|opposition|trine|sextile/);
  }
  assert.equal(r.closing, 'These use the tropical zodiac. Easy links tend to bring ease and tight links tend to bring friction, and most relationships have both.');
});

test('closings are trimmed and the Personal Year line loses the movement/rest sentence', () => {
  const centers = buildCenterEffects(ck(['throat']), ck([]), labels, known);
  assert.equal(centers.closing, 'These are tendencies in how your two designs meet, not a verdict. An open center is also where a person can learn the most.');
  const blank = { sun: 0, moon: 0, venus: 0, mars: 0, jupiter: 0, saturn: 0 };
  const c = (asc: number) => ({ ...Object.fromEntries(Object.entries(blank).map(([k, v]) => [k, { longitude: v }])), houses: { cusps: [], ascendant: asc, mc: 0, system: 'Whole Sign' } }) as unknown as ChartData;
  assert.equal(buildHouseOverlays(c(0), c(90), labels, known).closing, 'These use whole-sign houses and the tropical zodiac. Most pairs have both easy and demanding areas.');
  const n = buildNumberPair({ lifePath: 7, personalYear: 4 }, { lifePath: 5, personalYear: 11 }, labels);
  assert.doesNotMatch(JSON.stringify(n), /movement and the other toward rest/);
  assert.ok(buildConnections(gk([20, 34]), gk([]), labels, known).closing.length > 0);
});

test('phone labels and the list line', () => {
  const t = readFileSync('mobile/src/components/practice/Together.tsx', 'utf8');
  assert.match(t, /"Human Design · channels"/);
  assert.match(t, /"Human Design · centers"/);
  assert.match(t, /The links that matter most between your two birth charts, the most important first\./);
  assert.match(t, /\{e \? <CentersSection e=\{e\} \/> : <Text style=\{styles\.small\}>\{c\.closing\}<\/Text>\}/);
  assert.match(readFileSync('mobile/src/components/practice/Tribe.tsx', 'utf8'), /\. Tap a name to see how you fit\./);
});
