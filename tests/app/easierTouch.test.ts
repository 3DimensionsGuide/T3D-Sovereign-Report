import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { closesSheet, isPullingDown } from '../../mobile/src/lib/sheetPull';

const read = (p: string) => readFileSync(`mobile/src/${p}`, 'utf8');
const all = readdirSync('mobile/src', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.tsx'));

test('every page makes room for the keyboard', () => {
  assert.match(read('components/Screen.tsx'), /<ScrollView[^]*?automaticallyAdjustKeyboardInsets[^]*?>/);
  // A page with a text field must use Screen, or look after the keyboard itself.
  for (const f of all.filter((x) => x.startsWith('app/'))) {
    if (/<Field\b|<TextInput\b/.test(read(f))) assert.match(read(f), /<Screen\b|<FlatList|<SectionList/, f);
  }
});

test('a fact in My Chart is one full-size button', () => {
  const card = read('components/TriadCard.tsx');
  assert.match(card, /<TermPressable id=\{id\} label=\{`\$\{row\.label\}: \$\{row\.value\}`\}/);
  assert.match(card, /row: \{ minHeight: 44/);
  assert.match(card, /stack: \{ minHeight: 48/);
});

test('a Road dial is one full-size button', () => {
  const dial = read('components/PersonalDial.tsx');
  assert.match(dial, /<TermPressable[^]*?style=\{styles\.wrap\}/);
  assert.doesNotMatch(dial, /<Term /);
});

test('one bottom sheet, and pulling it down closes it', () => {
  for (const f of ['Explain', 'TransitSheet', 'PlanetSheet']) {
    assert.match(read(`components/${f}.tsx`), /<Sheet /, f);
    assert.doesNotMatch(read(`components/${f}.tsx`), /<Modal|grabber/, f);
  }
  const sheet = read('components/Sheet.tsx');
  assert.match(sheet, /\{\.\.\.pull\.panHandlers\}/);
  assert.match(sheet, /onAccessibilityEscape/);
  assert.match(sheet, /contentOffset\.y < -64\) leave\(\)/);
});

test('when a pull takes hold, and when letting go closes the sheet', () => {
  assert.equal(isPullingDown(0, 3), false, 'a resting finger');
  assert.equal(isPullingDown(20, 12), false, 'sideways');
  assert.equal(isPullingDown(2, -20), false, 'upward');
  assert.equal(isPullingDown(3, 12), true);
  assert.equal(closesSheet(40, 0.1, 600), false, 'a short slow pull springs back');
  assert.equal(closesSheet(130, 0.1, 600), true, 'a long pull');
  assert.equal(closesSheet(30, 1.2, 600), true, 'a quick flick');
  assert.equal(closesSheet(200, -0.5, 600), false, 'changed their mind');
  assert.equal(closesSheet(70, 0, 240), true, 'a short sheet needs a shorter pull');
});

test('arrows, ticks, crosses and choices are drawn, not typed', () => {
  for (const f of all) {
    const code = read(f).replace(/\/\*[^]*?\*\/|\/\/[^\n]*/g, '');
    assert.doesNotMatch(code, /[‹›✕✓←]|'○'|'◉' :|'● '/u, f);
  }
});
