/**
 * Readings → Road, group B (Dec 21, 2026): each card says its summary once, a long first sentence shows whole
 * instead of cut off, the pinned bar gets short "Your name" / "Right now" chips, and the Inner drivers intro
 * opens on the name.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { INNER_DRIVERS_MECHANISM } from '../../src/lib/report/advanced/road/road-content';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const n = read('mobile/src/components/readings/NumerologyReading.tsx');

test('no Road card repeats its summary inside', () => {
  assert.doesNotMatch(n, /THE CORE THEME|THE FREQUENCY/);
  assert.doesNotMatch(n, /label="WHAT IT MEANS" text=\{(k\.theme|data\.birthday\.description|data\.attitude\.description)\}/);
  assert.match(n, /title="Birthday Number" subtitle=\{data\.birthday\.description\} \/>/);
  assert.match(read('mobile/src/components/ReadingBlocks.tsx'), /children\?: ReactNode;/);
});

test('a closed summary never ends cut off with an ellipsis', () => {
  assert.match(read('mobile/src/components/ReadingBlocks.tsx'), /short\.endsWith\('…'\) \? \(sentences\(text\)\[0\] \?\? text\) : short/);
});

test('long section titles get short chips', () => {
  assert.match(n, /title="Your name in nine columns" chip="Your name"/);
  assert.match(n, /title="Pinnacle and Challenge together" chip="Right now"/);
});

test('the Inner drivers intro opens on the name', () => {
  const m = /export function innerDriversNote[^]*?\n\}/.exec(n)![0];
  const fn = new Function('text', m.replace(/^export function innerDriversNote\(text: string\): string \{/, '').replace(/\}$/, '')) as (t: string) => string;
  const out = fn(INNER_DRIVERS_MECHANISM);
  assert.match(out, /^Your full birth name encodes three layers beneath your Life Path: what you/);
  assert.doesNotMatch(out, /mission itself/);
});
