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

test('colors are named in one place', () => {
  // The exceptions draw light or talk to Stripe and phone browsers, which can not read our names.
  const own = /StoryGlass|GlassPicture|checkout\/page|layout\.tsx/;
  const files = (readdirSync('src', { recursive: true }) as string[]).filter((f) => /^(app|components)\/.*\.tsx$/.test(f) && !f.startsWith('app/api') && !own.test(f));
  for (const f of files) assert.doesNotMatch(read(`src/${f}`), /#[0-9A-Fa-f]{6}\b/, f);
  const css = read('src/app/globals.css');
  for (const [, name] of css.matchAll(/var\((--[a-z0-9-]+)/g)) assert.ok(new RegExp(`${name}\\s*:`).test(css) || /^--(t|sy|mx|my|d|melt)$/.test(name!), `${name} is not defined`);
});
