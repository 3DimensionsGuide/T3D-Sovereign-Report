/**
 * The terms page says things about how the product behaves. This checks it is still telling the
 * truth.
 *
 * A legal page is the one place in a codebase where prose is a promise, and it is also the page
 * nobody opens when they rename a tab. The claims below were each verified against the code once,
 * by hand; this is what stops them drifting apart afterwards. Where a claim names something the
 * app displays, the expected value is read out of the app rather than typed here, so renaming the
 * thing fails the test instead of quietly making the terms wrong.
 */

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');

// JSX escapes an ampersand; a label in the app source does not.
const plain = (s: string) => s.replace(/&amp;/g, '&');

// Prose in JSX is wrapped to the source's line length, so a sentence is split by newlines and
// indentation that a reader never sees. Matching the sentence means matching it flattened.
const flat = (s: string) => s.replace(/\s+/g, ' ');

const terms = flat(plain(read('src/app/terms/page.tsx')));
const privacy = flat(read('src/app/privacy/page.tsx'));

test('the delete path in the terms is the path through the app', () => {
  const tabs = read('mobile/src/app/(tabs)/_layout.tsx');
  const birthCard = read('mobile/src/components/BirthDataCard.tsx');
  const yourData = read('mobile/src/app/your-data.tsx');

  // Each label is taken from the app, so renaming one there fails here.
  const tabLabel = /title: '([^']*Chart[^']*)'/.exec(tabs)?.[1];
  const buttonLabel = /label="([^"]*your data[^"]*)"/.exec(birthCard)?.[1];
  const deleteLabel = /cardTitle}>(Delete[^<]*)</.exec(yourData)?.[1];

  assert.ok(tabLabel, 'no chart tab label found in the app');
  assert.ok(buttonLabel, 'no "your data" button found on the birth data card');
  assert.ok(deleteLabel, 'no delete heading found on the your-data screen');

  for (const step of [tabLabel, buttonLabel, deleteLabel]) {
    assert.ok(terms.includes(step), `the terms do not name the step a person has to find: "${step}"`);
  }
});

/**
 * "Delete your data" and "some of it stays" have to appear together or the sentence is a promise
 * the code does not keep. The privacy policy has always said this; the terms did not.
 */
test('the terms admit that a payment record survives deletion', () => {
  const deletion = read('src/server/dataDeletion.ts');
  // The behaviour being described: a lead with an order is blanked, not removed.
  assert.match(deletion, /idsWithOrders\.has\(id\) \? blankIds : removeIds/);

  assert.match(terms, /payment record stays/);
  assert.match(terms, /accounting/);
  // And what is erased from it, so "stays" is not read as "we keep your details".
  assert.match(terms, /name, email address, birth details and results are erased/);
});

test('the terms and the privacy policy do not contradict each other on this', () => {
  assert.match(privacy, /we keep the payment record without your personal details/);
});

test('the noon default in the terms is the default in the engines', () => {
  const types = read('src/server/engines/types.ts');
  assert.match(types, /Defaults to "12:00"/);
  assert.match(terms, /12:00 noon/);
});

test('the currency named in the terms is the currency Stripe is given', () => {
  const intent = read('src/app/api/stripe/create-payment-intent/route.ts');
  assert.match(intent, /currency: 'usd'/);
  assert.match(terms, /Prices are in US dollars/);
});

test('the minimum age in the terms is the one the gate enforces', () => {
  const gate = read('src/lib/ageGate.ts');
  const min = /MINIMUM_AGE = (\d+)/.exec(gate)?.[1];
  assert.ok(min, 'no MINIMUM_AGE in the age gate');
  assert.ok(
    terms.includes(`aged ${min} and over`),
    `the terms do not state the age the gate actually enforces (${min})`,
  );
});

/**
 * Every address on this page has to be a mailbox somebody actually reads. The page cannot prove
 * that, but it can refuse to invent one: addresses come from contact.ts, which is the single
 * place they are decided, and a literal typed into the page would escape that.
 */
test('the terms print no address of their own', () => {
  assert.match(terms, /import \{ SUPPORT_EMAIL, PRIVACY_EMAIL \} from '@\/lib\/contact'/);

  const body = terms.slice(terms.indexOf('export default function'));
  const literal = /[\w.+-]+@3dimensions\.guide/.exec(body);
  assert.equal(literal, null, `an address is hardcoded into the page: ${literal?.[0]}`);
});
