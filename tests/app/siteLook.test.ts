/**
 * The app's look, carried to the website (Dec 29, 2026).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';

const read = (p: string) => readFileSync(p, 'utf8');

test('no purple is left on the website', () => {
  const files = (readdirSync('src', { recursive: true }) as string[]).filter((f) => /^(app|components)\/.*\.(tsx|css)$/.test(f) && !f.startsWith('app/api'));
  for (const f of files) assert.doesNotMatch(read(`src/${f}`), /amethyst|--royal|#2E1A47|#1F1235/i, f);
});

test('every picture the page asks for is there, and none is heavy', () => {
  const src = read('src/components/home/StoryGlass.tsx');
  const names = ['body', 'road', 'bead-green', 'bead-green-dark', ...[...src.matchAll(/name: '(lamp-\w+)'/g)].map((m) => m[1]!)];
  assert.equal(names.length, 7);
  for (const p of names.map((n) => `public/glass/${n}.webp`)) {
    assert.ok(existsSync(p), p);
    assert.ok(statSync(p).size < 120_000, p);
  }
});
