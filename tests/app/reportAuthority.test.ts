/**
 * The report and the app agree on Life Path and Authority (Dec 26, 2026).
 *
 * Life Path: the report reduced month and day digit by digit first, so November became 2 and the 22nd became 4,
 * and about 1 birth date in 40 printed a different Life Path from the app.
 * Authority: "Mental" had no entry in most of the report's wording tables, and the fallback was Sacral.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { calculateLifePath } from '../../src/server/engines/numerology';
import { computeLifePath } from '../../src/lib/report/schema/normalize';
import { forAuthority } from '../../src/lib/report/schema/authority';
import { AUTHORITY_CONTENT, AUTHORITY_DISTORTION } from '../../src/lib/report/section3/hd-content';
import { AUTHORITY_PROTOCOL } from '../../src/lib/report/tokens';

test('the report and the chart engine give the same Life Path for every birth date from 1900 to 2030', () => {
  const wrong: string[] = [];
  for (let t = Date.UTC(1900, 0, 1); t < Date.UTC(2031, 0, 1); t += 864e5) {
    const d = new Date(t).toISOString().slice(0, 10);
    const report = computeLifePath(d);
    if (report.reduced !== calculateLifePath(d)) wrong.push(d);
    if (Number(report.display.split('/').pop()) !== report.reduced) wrong.push(`${d} shown as ${report.display}`);
  }
  assert.deepEqual(wrong.slice(0, 5), []);
});

test('11 and 22 are kept whole in the month and the day', () => {
  assert.equal(computeLifePath('1980-11-22').display, '42/6');
  assert.equal(computeLifePath('1980-11-18').display, '29/11');
  assert.equal(computeLifePath('1950-05-11').display, '22');
  assert.equal(computeLifePath('1957-01-29').display, '34/7');
});

const AUTHORITIES = ['Emotional', 'Sacral', 'Splenic', 'Ego', 'Self-Projected', 'Mental', 'Lunar'];

test('every Authority the engine can give finds its own wording, and only Sacral finds the Sacral wording', () => {
  for (const [name, table] of Object.entries({ AUTHORITY_CONTENT, AUTHORITY_DISTORTION, AUTHORITY_PROTOCOL }) as [string, Record<string, unknown>][]) {
    const found = AUTHORITIES.map((a) => forAuthority(table, a));
    assert.equal(new Set(found).size, AUTHORITIES.length, `${name}: two Authorities share one entry`);
    assert.equal(forAuthority(table, 'Sacral'), table['Sacral']);
  }
  assert.equal(forAuthority(AUTHORITY_CONTENT, 'Mental'), AUTHORITY_CONTENT['None']);
  assert.equal(forAuthority(AUTHORITY_CONTENT, 'No Inner Authority'), AUTHORITY_CONTENT['None']);
  assert.notEqual(forAuthority(AUTHORITY_CONTENT, 'something new'), AUTHORITY_CONTENT['Sacral']);
});

test('no report page falls back to the Sacral wording by itself', () => {
  const walk = (dir: string): string[] => readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : /\.tsx?$/.test(f) ? [p] : [];
  });
  for (const f of walk('src/lib/report')) assert.doesNotMatch(readFileSync(f, 'utf8'), /\?\?\s*'Sacral'|\['Sacral'\]!/, f);
});

test('the wording tables kept inside the report pages cover all seven Authorities', () => {
  for (const [file, table] of [['section6/Pages36to39.tsx', 'DECISION_PACE'], ['section5/Page32StoplightFriction.tsx', 'RETURN_BY_AUTHORITY']] as const) {
    const s = readFileSync(`src/lib/report/${file}`, 'utf8');
    const body = s.slice(s.indexOf(`const ${table}`), s.indexOf('\n};', s.indexOf(`const ${table}`)));
    for (const a of ['Sacral', 'Emotional', 'Splenic', 'Self-Projected', 'Ego', 'None', 'Lunar']) assert.match(body, new RegExp(`^\\s+'?${a}'?:`, 'm'), `${table} ${a}`);
  }
});

test('the Moon sign pages speak to every Authority, so none of them says "your Sacral"', () => {
  const s = readFileSync('src/lib/report/section5/Page32StoplightFriction.tsx', 'utf8');
  const moons = s.slice(s.indexOf('const MOON_FRICTION'), s.indexOf('const RETURN_BY_AUTHORITY'));
  assert.ok(moons.length > 1000);
  assert.doesNotMatch(moons, /sacral|\bgut\b/i);
  assert.match(moons, /ask: is this my Authority, or just the heat\?/);
});
