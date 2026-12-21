/**
 * The bound edition is carried by AsyncLocalStorage, not React context (Dec 21, 2026). Next.js builds server routes
 * against React's server build, which has no createContext; a context in the report code failed the production
 * build ("Failed to collect page data for /api/preview-advanced-full") and stopped every deploy after 2ef0954.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { renderInEdition, useEdition } from '../../src/lib/report/shared/edition';

test('the edition is set inside a render, across awaits, and absent outside it', async () => {
  assert.equal(useEdition(), null);
  const seen = await renderInEdition('sovereign', async () => {
    const before = useEdition();
    await new Promise((r) => setTimeout(r, 5));
    return [before, useEdition()];
  });
  assert.deepEqual(seen, ['sovereign', 'sovereign']);
  assert.equal(useEdition(), null);
});

test('two renders at once keep their own edition', async () => {
  const [a, b] = await Promise.all([
    renderInEdition('sovereign', async () => { await new Promise((r) => setTimeout(r, 5)); return useEdition(); }),
    (async () => { await new Promise((r) => setTimeout(r, 1)); return useEdition(); })(),
  ]);
  assert.equal(a, 'sovereign');
  assert.equal(b, null);
});

test('no report code uses React context or state hooks, which the server build of React does not have', () => {
  const walk = (d: string): string[] => readdirSync(d).flatMap((n) => {
    const p = join(d, n);
    return statSync(p).isDirectory() ? walk(p) : /\.tsx?$/.test(p) ? [p] : [];
  });
  for (const f of walk('src/lib/report')) {
    const s = readFileSync(f, 'utf8');
    assert.doesNotMatch(s, /\bcreateContext\b|\buseContext\b|\buseState\b|\buseEffect\b|\buseReducer\b/, f);
  }
});
