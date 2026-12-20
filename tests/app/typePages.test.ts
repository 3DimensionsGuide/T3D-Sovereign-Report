import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HD_TYPE_PAGES } from '../../src/lib/hdTypePages';
import { TYPE_CONTENT } from '../../src/lib/report/section3/hd-content';

const read = (p: string) => readFileSync(p, 'utf8');
const ROUTE = 'src/app/human-design/[type]/page.tsx';

test('every type page reads from the vetted type content, so the site cannot drift from the reports', () => {
  for (const [slug, page] of Object.entries(HD_TYPE_PAGES)) {
    assert.ok(TYPE_CONTENT[page.typeKey], `${slug} has no TYPE_CONTENT entry`);
  }
  const route = read(ROUTE);
  assert.match(route, /TYPE_CONTENT\[page\.typeKey\]/);
  assert.match(route, /content\.strategy/);
  assert.match(route, /content\.notSelf/);
});

test('each type page has its own canonical address and a search title and description of a sensible length', () => {
  const route = read(ROUTE);
  assert.match(route, /canonical: `\/human-design\/\$\{type\}`/);
  assert.match(route, /dynamicParams = false/);
  assert.doesNotMatch(route, /robots: \{ index: false/);
  for (const [slug, page] of Object.entries(HD_TYPE_PAGES)) {
    assert.ok(page.description.length <= 160, `${slug} description is ${page.description.length} characters`);
    assert.ok(page.seoTitle.length <= 70, `${slug} title is ${page.seoTitle.length} characters`);
    assert.doesNotMatch(page.seoTitle, /The 3 Dimensions|T3D/, `${slug} title repeats the site name`);
  }
});

test('every type page is in the sitemap', () => {
  const map = read('src/app/sitemap.ts');
  for (const slug of Object.keys(HD_TYPE_PAGES)) {
    assert.ok(map.includes(`/human-design/${slug}\``), `sitemap ${slug}`);
  }
});

test('the Generator page describes the type the way the engine decides it', () => {
  const engine = read('src/server/engines/human_design.ts');
  assert.match(engine, /if \(sacralDefined && motorToThroat\) return 'Manifesting Generator'/);
  assert.match(engine, /if \(sacralDefined\) return 'Generator'/);
  const page = HD_TYPE_PAGES['generator']!;
  assert.match(page.howDecided, /defined Sacral/);
  assert.match(page.howDecided, /no motor center connected straight to the Throat/);
  assert.match(page.compareWith.difference, /motor center connected straight to the Throat/);
});

test('a type page makes no population or percentage claims the product cannot source', () => {
  const text = read(ROUTE) + JSON.stringify(HD_TYPE_PAGES);
  assert.doesNotMatch(text, /\d+\s?%|percent of (the )?(population|people)/i);
});
