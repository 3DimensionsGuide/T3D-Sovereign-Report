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
  assert.match(nav, /T3D_seal\.png"[\s\S]{0,120}borderRadius: '50%'/);
  const footer = read('src/components/navigation/Footer.tsx');
  assert.match(footer, /T3D_mark\.png/);
  // Colour type 6 in a PNG's header means it has see-through parts.
  assert.equal(readFileSync('public/logos/T3D_mark.png')[25], 6);
});

test('checkout links the terms beside the privacy policy', () => {
  assert.match(read('src/app/checkout/page.tsx'), /href="\/terms"[\s\S]{0,200}href="\/privacy"/);
});

test('buyers are told which reports AI helps write, and only those', () => {
  assert.match(AI_NOTE, /Advanced and Sovereign Reports are written by AI/);
  assert.doesNotMatch(AI_NOTE, /Base/);
  assert.match(read('src/app/pricing/page.tsx'), /\{AI_NOTE\}/);
  assert.match(read('src/app/checkout/page.tsx'), /productSlug !== 'base-report' && \([\s\S]{0,200}\{AI_NOTE\}/);
  // The four engines behind those pages really do sign in to the AI. The note promises they send no name.
  for (const part of ['vehicle', 'road', 'stoplight', 'integration']) {
    const engine = read(`src/lib/report/schema/${part}SynthesisEngine.ts`);
    assert.match(engine, /'x-api-key': apiKey/, part);
    assert.ok(engine.indexOf('READER DATA') < engine.indexOf('synthesis paragraph now'), part);
    assert.match(engine, /Name: \{\{NAME\}\}/, part);
    assert.doesNotMatch(engine.slice(engine.indexOf('READER DATA'), engine.indexOf('synthesis paragraph now')), /\$\{data\.(firstName|lastName|email|birth\w*)\}/, part);
  }
});
