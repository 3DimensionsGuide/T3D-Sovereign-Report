import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withArticle } from '../../src/lib/app/article';
import { readdirSync, readFileSync } from 'node:fs';

const read = (p: string) => readFileSync(`mobile/src/${p}`, 'utf8');
const PAGES = ['glossary', 'method', 'your-data', 'rhythm', 'year', 'meet-triad', 'share-card', 'premium'];

test('every side page has the one header, with Back at the top', () => {
  for (const f of PAGES) {
    const s = read(`app/${f}.tsx`);
    assert.equal((s.match(/<PageHeader title="/g) ?? []).length, 1, f);
    assert.doesNotMatch(s, /backText|label="Back"/, f);
  }
  const h = read('components/PageHeader.tsx');
  assert.match(h, /accessibilityLabel="Back"/);
  assert.match(h, /width: 48, height: 48/);
  assert.match(h, /router\.canGoBack\(\)/);
});

test('side pages have no colored side stripe', () => {
  for (const f of PAGES) assert.doesNotMatch(read(`app/${f}.tsx`), /AccentView|borderLeft|styles\.bar\b/, f);
});

test('icons on side pages are drawn, not typed', () => {
  for (const f of PAGES) assert.doesNotMatch(read(`app/${f}.tsx`), /[●▲◆○◷◇◌✕⚠←]/u, f);
  const all = (readdirSync('mobile/src', { recursive: true }) as string[]).filter((f) => f.endsWith('.tsx'));
  for (const f of all) assert.doesNotMatch(read(f), /⚠/u, f);
});

test('Your year ahead and Meet your Triad show the person\'s own glass', () => {
  const year = read('app/year.tsx');
  for (const l of ['stoplight', 'road', 'vehicle']) assert.match(year, new RegExp(`lens="${l}"`));
  assert.match(read('app/meet-triad.tsx'), /<LensTile lens=\{lens\}/);
});

test('the glass on Your year ahead matches the number and sign it names', () => {
  const year = read('app/year.tsx');
  assert.match(year, /lens="stoplight" glass=\{y\.topic\.sign\}/);
  assert.match(year, /glass=\{y\.pace\.personalYear\}/);
  assert.equal(withArticle('Uranus opposition'), 'a Uranus opposition');
  assert.equal(withArticle('Saturn return'), 'a Saturn return');
  assert.match(readFileSync('src/lib/app/yearAhead.ts', 'utf8'), /=== 'now'\)\.map\(\(c\) => c\.name\);/);
});
