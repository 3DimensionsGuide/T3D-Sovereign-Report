/**
 * Readings → Vehicle, group C (Dec 21, 2026): the reset label says "reset" once, Authority is capitalized in the
 * mechanism openers, the app names the G Center and Heart as My Chart does, and center subtitles are sentence case.
 * The Manifesting Generator Strategy wording is deliberately left as it is.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');

test('the reset label says reset once', () => {
  const v = read('mobile/src/components/readings/VehicleReading.tsx');
  assert.match(v, /label=\{resetLabel\(data\.authority\.reset\.title\)\}/);
  assert.match(v, /\/reset\$\/\.test\(lower\)/);
});

test('Authority is capitalized where each mechanism opens', () => {
  const hd = read('src/lib/report/section3/hd-content.ts');
  assert.doesNotMatch(hd, /mechanism:\s+'Your authority /);
  assert.equal((hd.match(/mechanism:\s+'Your Authority /g) ?? []).length, 7);
});

test('the app names centers as My Chart does, with sentence-case subtitles', () => {
  const r = read('src/app/api/app/vehicle/route.ts');
  assert.match(r, /APP_CENTER_NAME: Record<string, string> = \{ g_center: 'G Center', heart: 'Heart' \}/);
  assert.equal((r.match(/title: sentenceCase\(/g) ?? []).length, 2);
});
