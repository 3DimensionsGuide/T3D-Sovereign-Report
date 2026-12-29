import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = (p: string) => readFileSync(p, 'utf8');
const PAGES = ['tropical-vs-sidereal', 'how-we-calculate', 'about', 'support'];

test('the home page title says what the tool is, in words people search for', () => {
  const layout = read('src/app/layout.tsx');
  assert.match(layout, /default: 'Free Human Design, Numerology & Astrology Calculator \| The 3 Dimensions'/);
});

test('each public reading page exists, has its own canonical address and does not repeat the site name in its title', () => {
  for (const slug of PAGES) {
    const f = `src/app/${slug}/page.tsx`;
    assert.ok(existsSync(f), f);
    const src = read(f);
    assert.match(src, new RegExp(`canonical: '/${slug}'`), slug);
    assert.doesNotMatch(src, /title: '[^']*(T3D Studio|The 3 Dimensions)/, slug);
    assert.doesNotMatch(src, /robots: \{ index: false/, slug);
  }
});

test('the public pages are in the sitemap and linked from the footer', () => {
  const map = read('src/app/sitemap.ts');
  const footer = read('src/components/navigation/Footer.tsx');
  for (const slug of PAGES) {
    assert.ok(map.includes(`/${slug}\``), `sitemap ${slug}`);
    assert.ok(footer.includes(`href: '/${slug}'`), `footer ${slug}`);
  }
});

test('the methodology page states the methods the engine really uses', () => {
  const page = read('src/app/how-we-calculate/page.tsx');
  const astro = read('src/server/engines/astrology.ts');
  assert.match(astro, /SE_SIDM_LAHIRI/);
  assert.match(astro, /WHOLE_SIGN_HSYS = 87/);
  assert.match(astro, /SE_TRUE_NODE/);
  assert.match(page, /Lahiri/);
  assert.match(page, /Whole Sign/);
  assert.match(page, /true node/);
  assert.match(page, /88 degrees/);
  assert.match(page, /Pythagorean/);
});

test('the pricing page describes each tier to search engines from the live price, and promises no rating or result', () => {
  const src = read('src/app/pricing/page.tsx');
  assert.match(src, /'@type': 'Product'/);
  assert.match(src, /dbProduct\.priceCents \/ 100/);
  assert.doesNotMatch(src, /aggregateRating|AggregateOffer|"review"|'review'/);
});
