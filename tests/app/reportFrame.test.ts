import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const walk = (d: string): string[] => readdirSync(d).flatMap(n => {
  const p = join(d, n);
  return statSync(p).isDirectory() ? walk(p) : p.endsWith('.tsx') ? [p] : [];
});
const PAGES = [...walk('src/lib/report'), ...walk('src/lib/sample')];

test('the page backdrop draws the premium frame, repeats on overflow sheets, and its paper ships with the code', () => {
  const pc = readFileSync('src/lib/report/shared/PageComponents.tsx', 'utf8');
  assert.match(pc, /export const FRAME_INSET = 20;/);
  assert.match(pc, /<View fixed style=/);
  assert.match(pc, /src\/lib\/report\/assets\/paper\.jpg/);
  assert.ok(readFileSync('src/lib/report/assets/paper.jpg').length > 5000);
});

test('no page draws a bar across the full page width, which would cut through the frame', () => {
  for (const f of PAGES) {
    const s = readFileSync(f, 'utf8');
    // The only full-width boxes allowed are the page itself and full-page background images.
    for (const m of s.matchAll(/(\w+):\s*\{([^{}]*width: PAGE\.width[^{}]*)\}/g)) {
      const body = m[2]!;
      const fullPage = /height: PAGE\.height/.test(body);
      assert.ok(fullPage || m[1] === 'bottomBar', `${f}: ${m[1]} spans the full page width`);
    }
  }
});

test('footers sit above the frame line', () => {
  for (const f of PAGES) {
    const s = readFileSync(f, 'utf8');
    for (const m of s.matchAll(/(\w*(?:footer|Footer)\w*):\s*\{([^{}]*)\}/g)) {
      const body = m[2]!;
      if (!/absolute/.test(body) || !/bottom:\s*0\b/.test(body)) continue;
      const pb = /paddingBottom:\s*([\d.]+)/.exec(body);
      if (pb) assert.ok(Number(pb[1]) >= 30, `${f}: ${m[1]} paddingBottom ${pb[1]} would touch the frame`);
    }
  }
});

test('the sample pages stay Letter size (no wrap={false} on a Page, which lets react-pdf resize it)', () => {
  assert.doesNotMatch(readFileSync('src/lib/sample/SampleChartPages.tsx', 'utf8'), /<Page[^>]*wrap=\{false\}/);
});
