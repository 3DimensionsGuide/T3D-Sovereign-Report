/**
 * Page details of the website audit, group D (Dec 29, 2026).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { sunSignOf } from '../../src/lib/app/sunSign';
import { PRODUCT_DISPLAY } from '../../src/lib/products/catalog';

const read = (p: string) => readFileSync(p, 'utf8');
const css = read('src/app/globals.css');

test('a wrong address, an old invite and an empty checkout each say what to do next, inside the site', () => {
  for (const f of ['src/app/not-found.tsx', 'src/app/i/[token]/page.tsx', 'src/app/checkout/page.tsx']) {
    const src = read(f);
    assert.match(src, /<Nav \/>/, f);
    assert.match(src, /<Footer \/>/, f);
    assert.match(src, /className="lost"/, f);
    assert.match(src, /#calculator[`"]\}? className="t3d-cta"/, f);
  }
  const checkout = read('src/app/checkout/page.tsx');
  assert.ok(checkout.indexOf('if (!leadId) {') < checkout.indexOf('Choose your report'), 'no order form without a chart');
  assert.match(checkout, /PRODUCT_DISPLAY\[asked\] \? asked : 'sovereign-report'/);
});

test('the report buttons are short enough for one line each', () => {
  for (const p of Object.values(PRODUCT_DISPLAY)) assert.ok(p.ctaLabel.length <= 24, p.ctaLabel);
});

test('no website text is set smaller than 13', () => {
  const files = (readdirSync('src', { recursive: true }) as string[]).filter((f) => /^(app|components)\/.*\.tsx$/.test(f) && !f.startsWith('app/api'));
  for (const f of files) {
    for (const [hit, n] of read(`src/${f}`).matchAll(/fontSize: ?'?([\d.]+)(?=[,'\s}])/g)) assert.ok(Number(n) >= 13, `${f}: ${hit}`);
    for (const [hit, n] of read(`src/${f}`).matchAll(/fontSize: ?'([\d.]+)rem'/g)) assert.ok(Number(n) * 16 >= 13, `${f}: ${hit}`);
  }
  for (const [hit, n] of css.matchAll(/font-size: ([\d.]+)px/g)) assert.ok(Number(n) >= 13, hit);
});

test('every section of the home page starts at the logo', () => {
  assert.match(css, /\.wrap \{ width: 100%; max-width: 1200px; margin-inline: auto; padding-inline: clamp\(20px,4vw,40px\); \}/);
  for (const f of ['TriadStory', 'WhatsInside', 'FAQ']) assert.match(read(`src/components/home/${f}.tsx`), /className="wrap/, f);
  assert.match(read('src/components/navigation/Nav.tsx'), /maxWidth: 1200[\s\S]{0,60}clamp\(20px,4vw,40px\)/);
  assert.doesNotMatch(css, /max-width: 1180px|max-width: 1320px/);
});

test('on a phone the histories fold away, and nothing is lost on a wide screen', () => {
  const src = read('src/components/home/Origins.tsx');
  assert.match(src, /aria-expanded=\{open === s\.key\} aria-controls=\{`origins-\$\{s\.key\}`\}/);
  const phone = css.slice(css.indexOf('.origins__more { display: none; }'));
  assert.match(phone, /@media \(max-width: 760px\)[\s\S]*\.origins__fold:not\(\.is-open\) \{ display: none; \}/);
});

test('the closed phone menu can not be reached with a keyboard', () => {
  assert.match(read('src/components/navigation/Nav.tsx'), /inert=\{!menuOpen\}/);
});

test('an invite reads the Sun sign from where a saved chart keeps it', () => {
  assert.equal(sunSignOf({ astrology: { tropical: { sun: { sign: 'Aries' } } } }), 'Aries');
  for (const none of [null, {}, { astrology: {} }, { astrology: { tropicalSun: { sign: 'Aries' } } }]) assert.equal(sunSignOf(none), null);
  for (const f of ['src/app/i/[token]/page.tsx', 'src/app/api/app/invite/route.ts']) assert.match(read(f), /sunSignOf\(/, f);
});

test('at checkout the payment box comes before the long list', () => {
  const src = read('src/app/checkout/page.tsx');
  assert.ok(src.indexOf('className="co-pay"') < src.indexOf('className="co-more"'));
});
