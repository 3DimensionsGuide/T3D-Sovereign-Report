import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { AI_NOTE } from '../../src/lib/products/catalog';

const read = (p: string) => readFileSync(p, 'utf8');

test('every list on the reading pages shows its bullets', () => {
  // The site's base styles hide them, so each list has to ask for them.
  const pages = (readdirSync('src/app', { recursive: true }) as string[]).filter((f) => f.endsWith('page.tsx'));
  for (const f of pages) {
    for (const [tag] of read(`src/app/${f}`).matchAll(/<ul style=\{\{[^}]*paddingLeft[^}]*\}\}/g)) {
      assert.match(tag, /listStyle: 'disc'/, f);
    }
  }
});

test('the logos carry no black square', () => {
  const nav = read('src/components/navigation/Nav.tsx');
  assert.match(nav, /T3D_mark\.png/);
  assert.doesNotMatch(nav, /T3D_seal|Navigation System/, 'one logo, the new one');
  const footer = read('src/components/navigation/Footer.tsx');
  assert.match(footer, /T3D_mark\.png/);
  // Colour type 6 in a PNG's header means it has see-through parts.
  assert.equal(readFileSync('public/logos/T3D_mark.png')[25], 6);
});

test('checkout links the terms beside the privacy policy', () => {
  assert.match(read('src/app/checkout/page.tsx'), /href="\/terms"[\s\S]{0,200}href="\/privacy"/);
});

test('buyers are told that AI writes the summary pages', () => {
  assert.match(AI_NOTE, /in our reports are written by AI/);
  assert.match(read('src/app/pricing/page.tsx'), /\{AI_NOTE\}/);
  assert.match(read('src/app/checkout/page.tsx'), /\{AI_NOTE\}/);
});
