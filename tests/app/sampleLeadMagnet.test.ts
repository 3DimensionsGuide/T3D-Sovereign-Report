import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BUCKETS } from '../../src/server/rateLimitCore';

const read = (p: string) => readFileSync(p, 'utf8');

test('the download route needs a good signed link and is rate limited', () => {
  const route = read('src/app/api/sample-chart/route.ts');
  assert.match(route, /limitRequest\(request, 'sample'\)/);
  assert.match(route, /checkSampleToken\(/);
  assert.match(route, /Cache-Control': 'no-store'/);
  assert.match(route, /force-dynamic/);
  assert.ok(BUCKETS.sample, 'a sample rate-limit bucket exists');
});

test('a link is only handed out when a fresh code was just proved, never for an address already opted in', () => {
  const route = read('src/app/api/email-optin/confirm/route.ts');
  const okBranch = route.slice(route.indexOf("result === 'ok'"));
  assert.match(okBranch, /sampleDownloadUrl\(/);
  const alreadyLine = route.split('\n').find(l => l.includes("result === 'already-opted-in'"))!;
  assert.doesNotMatch(alreadyLine, /downloadUrl/);
  assert.match(route, /already-opted-in'\) return NextResponse\.json\(\{ success: true \}\)/);
});

test('the offer under the results tells people they get their free chart pages, with confirmation and unsubscribe', () => {
  const offer = read('src/components/calculator/EmailOptInConfirm.tsx');
  assert.match(offer, /Your chart pages are free as a PDF: your Bodygraph, your four Pinnacles and your birth chart\./);
  assert.match(offer, /We will email you a code to confirm\. Entering it also adds you to the T3D list for occasional insights\. No spam\. Unsubscribe anytime\./);
});

test('the sample pages carry no written readings, no price, no page count and no pointers to report sections', () => {
  const pages = read('src/lib/sample/SampleChartPages.tsx');
  assert.doesNotMatch(pages, /\$\s?\d/);
  assert.doesNotMatch(pages, /\b\d+[- ]page\b/i);
  assert.doesNotMatch(pages, /Where You Need a Bridge|Section \d|PINNACLE_THEMES|TYPE_CONTENT|AUTHORITY_CONTENT/);
  assert.doesNotMatch(pages, /refund|guarantee/i);
  assert.match(pages, /3dimensions\.guide\/pricing/);
});

test('a sample link carries only a lead number and an expiry, never birth data or an address', () => {
  const links = read('src/server/sampleLinks.ts');
  assert.doesNotMatch(links, /birthData|birthDate|\.email\b/);
  assert.match(links, /`sample:v1:\$\{leadId\}:\$\{expiry\}`/);
  const email = read('src/lib/email/sendSampleChartEmail.ts');
  assert.doesNotMatch(email, /birthData|birthDate/);
});

test('the wheel page shows no table of placements, so the sample cannot be pasted into a prompt as a base table', () => {
  const pages = read('src/lib/sample/SampleChartPages.tsx');
  assert.doesNotMatch(pages, /formatPlacement|\.degree|\.minute|\.house\b/);
});

test('the wheel symbols font ships with the project and is registered with its license note', () => {
  assert.ok(readFileSync('public/fonts/T3DAstroSymbols.ttf').length > 1000);
  assert.match(read('public/fonts/T3DAstroSymbols-LICENSE.txt'), /DejaVu/);
  assert.match(read('src/lib/report/fonts.ts'), /family: 'T3D Astro Symbols'/);
});

test('someone already on the list gets their free chart pages straight away instead of a silent nothing', () => {
  const calc = read('src/app/api/calculate-t3d/route.ts');
  assert.match(calc, /optInCode === 'already-opted-in'[\s\S]*sampleDownloadUrl\(/);
  assert.match(calc, /sampleUrl/);
  const ui = read('src/components/calculator/EmailOptInConfirm.tsx');
  assert.match(ui, /status === 'already-opted-in' \? results\.sampleUrl/);
  assert.match(read('src/app/api/lead-email/route.ts'), /optInCode: 'already-opted-in', \.\.\.\(pageUrl/);
});
