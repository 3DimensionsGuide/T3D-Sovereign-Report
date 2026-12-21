/**
 * My Chart → Wheel, group C (Dec 21, 2026): aspects said aloud ("Sun opposite Moon"), "tight" for within 1°
 * in the birth chart and "peak" for today's sky, a shorter caption, one name for the glossary button,
 * and short house chips.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ASPECT_VERB, chipTitle } from '../../mobile/src/lib/copyText';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const panels = read('mobile/src/components/ChartPanels.tsx');

test('aspects read as spoken: "Sun opposite Moon", "Uranus conjunct Neptune"', () => {
  assert.equal(`Sun ${ASPECT_VERB.opposition} Moon`, 'Sun opposite Moon');
  assert.equal(`Uranus ${ASPECT_VERB.conjunction} Neptune`, 'Uranus conjunct Neptune');
  assert.match(panels, /\{pointName\(a\.a\)\} \{ASPECT_VERB\[a\.aspect\]\} \{pointName\(a\.b\)\}/);
  assert.doesNotMatch(panels, /\{pointName\(a\.a\)\} · /);
});

test('within 1° is "tight" in the birth chart and "peak" for today\'s sky; nothing says "exact"', () => {
  assert.doesNotMatch(panels, /· exact|, exact/);
  assert.match(panels, /a\.peak \? ' · tight'/);
  assert.match(panels, /litContact\.peak \? ' · peak'/);
  const glossary = read('src/lib/app/glossary.ts');
  assert.match(glossary, /marks those within 1° as tight\. In today’s sky, a contact is active within 3° and at its peak within 1°/);
  assert.doesNotMatch(glossary, /The exact angle is \$\{angle\}/);
});

test('the wheel caption is short, and the zodiac note shows only for sidereal', () => {
  assert.match(panels, /Thicker lines are tight, within 1°\./);
  assert.match(panels, /zodiac === 'sidereal' \? ' Aspects stay the same in the sidereal zodiac/);
});

test('one name for the glossary button, and house chips say "House 2"', () => {
  assert.match(read('mobile/src/app/(tabs)/chart.tsx'), /label="Browse all terms"/);
  assert.equal(chipTitle('astro:house:2', 'House 2: Resources & Values'), 'House 2');
  assert.equal(chipTitle('astro:aspect:trine', 'Trine'), 'Trine');
  assert.match(read('mobile/src/components/Explain.tsx'), /\{chipTitle\(r\.id, r\.title\)\}/);
});
