/**
 * The website shows the results first and asks for an email afterwards (Dec 29, 2026).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cleanEmail } from '../../src/lib/emailAddress';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
process.env.APP_SESSION_SECRET = 'a-test-secret-for-the-website-pass';

test('the calculator never asks for an email, and says so', () => {
  const form = read('src/components/calculator/CalculatorForm.tsx');
  assert.doesNotMatch(form, /id="email"|Email is required|emailOptIn/);
  assert.match(form, /emailLater: true/);
  assert.match(form, /NO EMAIL NEEDED/);
  const home = read('src/app/page.tsx');
  assert.match(home, /Free, in about a minute\. No email needed\./);
  assert.doesNotMatch(home, /Add your email and/);
});

test('the pass opens one chart, for a day, and can not be edited', async () => {
  const { makeWebEmailToken, checkWebEmailToken, WEB_EMAIL_SECONDS } = await import('../../src/server/webTokens');
  const now = Date.UTC(2026, 11, 29);
  const token = makeWebEmailToken(41, 2, now)!;
  assert.deepEqual(checkWebEmailToken(token, now), { ok: true, leadId: 41, epoch: 2 });
  assert.deepEqual(checkWebEmailToken(token.replace(/^41/, '42'), now), { ok: false, reason: 'invalid' });
  assert.deepEqual(checkWebEmailToken(token.replace('41.2.', '41.3.'), now), { ok: false, reason: 'invalid' });
  assert.deepEqual(checkWebEmailToken(token, now + (WEB_EMAIL_SECONDS + 1) * 1000), { ok: false, reason: 'expired' });
  for (const bad of [undefined, null, 41, '', '41', `${token}0`]) assert.equal(checkWebEmailToken(bad, now).ok, false);
});

test('the pass is not an app session, and an app session is not the pass', async () => {
  const { makeWebEmailToken, checkWebEmailToken } = await import('../../src/server/webTokens');
  const { makeAppSessionToken, checkAppSessionToken } = await import('../../src/server/appTokens');
  assert.equal(checkAppSessionToken(makeWebEmailToken(41, 1)).ok, false);
  assert.equal(checkWebEmailToken(makeAppSessionToken(41, 1)).ok, false);
});

test('the address route needs the pass, checks it against the chart, and tells nothing apart', () => {
  const route = read('src/app/api/lead-email/route.ts');
  assert.match(route, /limitRequest\(request, 'optIn'\)/);
  assert.match(route, /found\.sessionEpoch !== check\.epoch\) return answer\(401, EXPIRED\)/);
  assert.match(route, /noteAccessFailure/);
  assert.doesNotMatch(route, /body\.leadId/, 'a lead number from the browser is never trusted');
  assert.ok(route.indexOf('checkWebEmailToken(') < route.indexOf('attachEmail('));
  // Joining the list still takes the emailed code.
  assert.doesNotMatch(route, /emailOptIn: true/);
});

test('a chart with another address is copied, never taken over', () => {
  const src = read('src/server/attachEmail.ts');
  assert.match(src, /and\(eq\(leads\.id, lead\.id\), isNull\(leads\.email\)\)/);
  assert.match(src, /findExistingLead\(/);
  assert.match(src, /db\.insert\(leads\)/);
});

test('nobody can be charged before there is an address for the report', () => {
  const pay = read('src/app/api/stripe/create-payment-intent/route.ts');
  assert.ok(pay.indexOf('if (!email)') > 0 && pay.indexOf('if (!email)') < pay.indexOf('paymentIntents.create'));
  assert.match(pay, /const email = lead\?\.email/, 'the address on file, not one sent by the browser');
  const page = read('src/app/checkout/page.tsx');
  assert.match(page, /Where should we send your report\?/);
  assert.match(page, /if \(!leadId \|\| !email\) \{ setLoading\(false\); return; \}/);
  assert.match(page, /setClientSecret\(''\);\n    setOrderId\(null\);/, 'an old payment form is cleared first');
});

test('an address is checked and tidied the same way everywhere', () => {
  assert.equal(cleanEmail('  Maya@Example.com '), 'maya@example.com');
  for (const bad of ['', 'maya', 'maya@', 'maya@example', '@example.com', 'a b@example.com', null, 5, `${'a'.repeat(250)}@x.co`]) assert.equal(cleanEmail(bad), null);
});

test('a skipped field is brought into view, and its message is tied to it', () => {
  const form = read('src/components/calculator/CalculatorForm.tsx');
  assert.match(form, /showField\(\(STEP_FIELDS\[currentStep\]/);
  assert.match(form, /scrollIntoView\(\{ block: 'center' \}\)/);
  assert.match(form, /htmlFor=\{id\}/);
  assert.match(form, /<ErrorText id=\{id \? `\$\{id\}-err` : undefined\}>/);
});

test('error words are light enough to read, and the dark red is no longer used for them', () => {
  assert.match(read('src/app/globals.css'), /--error: +var\(--stoplight-text\)/);
  for (const f of ['components/calculator/CalculatorForm', 'components/calculator/EmailOptInConfirm', 'app/checkout/page', 'app/report/ReportClient']) {
    assert.doesNotMatch(read(`src/${f}.tsx`), /crimson-hi|⚠/, f);
  }
});
