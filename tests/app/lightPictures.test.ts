import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { keepEnd } from '../../mobile/src/lib/copyText';

const read = (p: string) => readFileSync(`mobile/src/${p}`, 'utf8');

test('the star\'s big sheet is unpacked once, only near the star, and handed back', () => {
  const star = read('components/MerkabahStar.tsx');
  assert.match(star, /useSheet\(SHEET, near && focused\)/);
  assert.equal((star.match(/useSheet\(/g) ?? []).length, 1);
  assert.doesNotMatch(star, /source=\{SHEET\}/);
  assert.match(read('lib/useSheet.ts'), /held\?\.release\(\)/);
  // A still picture is always there, so the star is never missing while the sheet loads.
  assert.match(star, /source=\{STILL\[/);
  for (const f of ['earthly', 'cosmic']) assert.ok(statSync(`mobile/assets/images/star/${f}.webp`).size < 40_000, f);
});

test('tabs nobody is looking at give up their pictures only when the app is left', () => {
  const pic = read('components/RoomPicture.tsx');
  assert.match(pic, /s === 'background'\) setAway\(true\)/);
  assert.match(pic, /s === 'active'\) setAway\(false\)/);
  assert.match(pic, /memoryWarning/);
  assert.match(read('components/Screen.tsx'), /<PicturesContext\.Provider value=\{focused \|\| !away\}>/);
  for (const f of ['LampArt', 'OpenerArt', 'RoadArt', 'Sigil', 'practice/WeekRods']) {
    assert.doesNotMatch(read(`components/${f}.tsx`), /<Image /, f);
  }
});

test('no view both fades in and sets its own opacity', () => {
  for (const f of ['RoomArt', 'JourneyCard', 'TriadMap', 'ErrorLine']) {
    for (const m of read(`components/${f}.tsx`).matchAll(/<Animated\.View[^>]*entering=[^]*?>\s/g)) assert.doesNotMatch(m[0], /opacity/, f);
  }
});

test('a large line never ends on one short word by itself', () => {
  assert.equal(keepEnd('Before committing, wait for something to respond to.'), 'Before committing, wait for something to respond\u00A0to.');
  assert.equal(keepEnd('Open: where you take in the world'), 'Open: where you take in the\u00A0world');
  assert.equal(keepEnd('Sun squares your Moon'), 'Sun squares your\u00A0Moon');
  assert.equal(keepEnd('Authority'), 'Authority');
  assert.equal(keepEnd('Something extraordinarily uncompromising'), 'Something extraordinarily uncompromising');
});

test('nothing a customer reads calls all four Variables PHS', async () => {
  const { VARIABLES_MECHANISM, VARIABLE_MEANING } = await import('../../src/lib/report/tokens');
  assert.doesNotMatch(VARIABLES_MECHANISM + Object.values(VARIABLE_MEANING).join(' '), /PHS|Primary Health/);
  assert.match(VARIABLES_MECHANISM, /^Variables are four Left\/Right arrows built into every chart: Digestion, Environment, Perspective, and Motivation/);
});
