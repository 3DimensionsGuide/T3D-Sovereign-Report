/**
 * My Chart → Wheel, group A, reviewed on a phone Dec 21, 2026: the term sheet fades under its Close bar,
 * its group label is sentence case, planet rows never break mid-row, no divider under a card's last row,
 * "retrograde" in words (and never on the Node), and no Triad edge on the single-lens cards.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { placementLine, showRetro } from '../../mobile/src/lib/copyText';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const panels = read('mobile/src/components/ChartPanels.tsx');
const explain = read('mobile/src/components/Explain.tsx');

test('the term sheet fades under its Close bar once scrolled, and its group label is not in capitals', () => {
  const sheet = read('mobile/src/components/Sheet.tsx');
  assert.match(explain, /<Sheet visible=\{currentId !== null\}[^\n]*page=\{currentId\}/);
  assert.match(sheet, /\{scrolled \? <BarFade color=\{colors\.surface\}/);
  assert.match(sheet, /onScroll=\{\(e\) => setScrolled\(e\.nativeEvent\.contentOffset\.y > 4\)\}/);
  assert.match(sheet, /setScrolled\(false\);\s*scroller\.current\?\.scrollTo\(\{ y: 0, animated: false \}\);\s*\}, \[page\]\)/);
  assert.doesNotMatch(explain, /toUpperCase\(\)/);
});

test('planet rows put the position under the name, and the orb never splits', () => {
  assert.ok((panels.match(/<PlacementText /g) ?? []).length >= 3); // today, planets, angles, and (Bodygraph A) channel rows
  assert.doesNotMatch(panels, /' ℞'/);
  assert.match(panels, /<Text style=\{styles\.orbValue\} numberOfLines=\{1\}>/);
  assert.match(panels, /orbValue: \{[^}]*flexShrink: 0/);
});

test('no divider under the last row of a card', () => {
  assert.match(panels, /rowLast: \{ borderBottomWidth: 0 \}/);
  assert.ok((panels.match(/&& styles\.rowLast\]/g) ?? []).length >= 4); // today, planets, angles, aspects, and the Bodygraph lists
});

test('retrograde is written as a word, and never on the North Node', () => {
  assert.equal(placementLine('saturn', "24°15' Aquarius", 4, true), "24°15' Aquarius · House 4 · retrograde");
  assert.equal(placementLine('northNode', "4°33' Sagittarius", 2, true), "4°33' Sagittarius · House 2");
  assert.equal(placementLine('sun', "7°32' Libra", 12, false), "7°32' Libra · House 12");
  assert.equal(showRetro('northNode', true), false);
});

test('the Wheel and Bodygraph cards carry no Triad edge', () => {
  assert.doesNotMatch(panels, /TriadEdge/);
});

test('the Node is never called retrograde: not in the sheet line, not as an R on the wheel', () => {
  assert.match(read('src/lib/app/glossary.ts'), /p\.retrograde && !m\[1\]!\.endsWith\('Node'\) \? ', retrograde'/);
  const wheel = read('mobile/src/charts/wheel.ts');
  assert.equal((wheel.match(/if \(pl\.retrograde && pl\.body !== 'northNode'\)/g) ?? []).length, 2);
});
