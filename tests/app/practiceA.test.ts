/**
 * Practice, group A: the result card says its title once, and the breaths button is one centered line.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');

test('the result card shows the decision title beside the lamp and nowhere else', () => {
  const src = read('mobile/src/components/practice/ResultLamp.tsx');
  assert.match(src, /<Text style=\{styles\.phrase\}>\{title\}<\/Text>/);
  assert.equal((src.match(/\{title\}/g) ?? []).length, 1, 'the title appears once');
  assert.doesNotMatch(src, /LAMP_PHRASE/);
});

test('no generic lamp phrase is left that could contradict a clear no', () => {
  const src = read('mobile/src/lib/practiceLamps.ts');
  assert.doesNotMatch(src, /LAMP_PHRASE/);
  assert.doesNotMatch(src, /Conditions favor waiting/);
});

test('the breaths button stretches to full width and button labels are centered', () => {
  const ring = read('mobile/src/components/practice/BreathRing.tsx');
  assert.match(ring, /<View style=\{styles\.button\}>\s*<GoldButton/);
  assert.match(ring, /button: \{ alignSelf: 'stretch' \}/);
  const btn = read('mobile/src/components/GoldButton.tsx');
  assert.match(btn, /label: \{[^}]*textAlign: 'center'/);
});
