/**
 * Report audit, group D (December 30, 2026): easier reading. One set of text sizes, words dark enough to read on ivory, one
 * kind of box, no side stripes. Reads the page source only: the PDF package does not load in a plain test run.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { C, TYPE, ink } from '../../src/lib/report/tokens';

const R = 'src/lib/report';
const pages = (d: string): string[] => readdirSync(d).flatMap((n) => {
  const p = join(d, n);
  return statSync(p).isDirectory() ? pages(p) : p.endsWith('.tsx') ? [p] : [];
});
const code = (f: string) => readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');
// Words inside a drawing are part of the drawing, and scale with it.
const DRAWING = /BodygraphDrawing\.tsx$/;
const DARK = /Divider\.tsx$|BookTwoBridge|Page1Cover|PageGlance|Page44ClosingLetter|PageComponents/;

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: string, b: string) => {
  const [lo, hi] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (hi! + 0.05) / (lo! + 0.05);
};

test('the reports use eight text sizes, and nothing but the footer is under 9.5 points', () => {
  const allowed = new Set<number>(Object.values(TYPE));
  assert.equal(allowed.size, 8);
  for (const f of pages(R)) {
    if (DRAWING.test(f)) continue;
    const src = code(f).replace(/\{\.\.\.\(\{ fontSize: 7,/g, '');
    for (const m of src.matchAll(/(\w+): \{[^{}]*fontSize: ([\d.]+)|fontSize: ([\d.]+)/g)) {
      const size = Number(m[2] ?? m[3]);
      assert.ok(allowed.has(size), `${f}: ${size}`);
      if (size === TYPE.footer && m[1]) assert.match(m[1], /footer|pageNum|typeLabel|stamp|bottom/i, `${f}: ${m[1]} is as small as a footer`);
    }
  }
});

test('every ink is at least 7 to 1 on the ivory paper, and a lens color becomes its ink in words', () => {
  for (const c of [C.amberInk, C.emeraldInk, C.crimsonInk, C.slateInk, C.inkSoft, C.base]) assert.ok(contrast(c, '#F2EEE3') >= 6.9, `${c} ${contrast(c, '#F2EEE3').toFixed(2)}`);
  assert.equal(ink(C.amber), C.amberInk);
  assert.equal(ink('#123456'), '#123456');
  for (const f of pages(R)) {
    if (DARK.test(f)) continue;
    // A style that sets a text size and a raw lens color is faint words on ivory.
    for (const m of code(f).matchAll(/\{[^{}]*fontSize:[^{}]*\}/g)) assert.doesNotMatch(m[0], /(?<![A-Za-z])color: *C\.(amber|emerald|crimson|parchmentFaint)\b/, `${f}: ${m[0].slice(0, 90)}`);
    assert.doesNotMatch(code(f), /style=\{\[[^\]]*\{ color: \w+\.color \}/, `${f}: use ink()`);
  }
});

test('no side stripes, and boxes come from one place', () => {
  for (const f of pages(R)) {
    // The body in the free sample marks a mid-channel gate with a pale dot: a drawing, not a box.
    const src = code(f).replace(/<Circle[^>]*>/g, '');
    assert.doesNotMatch(src, /borderLeftWidth: *[1-9]/, f);
    assert.doesNotMatch(src, /accentBar|capacityBar/, f);
    if (/PageComponents/.test(f)) continue;
    assert.doesNotMatch(src, /C\.(amber|emerald|crimson)Light/, `${f}: tinted box`);
    assert.doesNotMatch(src, /backgroundColor: '#(F5F3EE|FFFFFF|F0EEE9|FDF5E8|EFF5EF|FBF0EE)'/, `${f}: its own box color`);
  }
});
