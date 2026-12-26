/**
 * A "payment succeeded" notification delivers once. Repeats skip, a paid-but-undelivered order
 * gets one retry after 15 minutes, refunded orders stay refunded, and a late "failed" cannot undo a payment.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { decideDelivery, RETRY_AFTER_MS } from '../../src/server/orderDeliveryRule';

const now = new Date('2026-12-26T15:00:00Z');
const ago = (ms: number) => new Date(now.getTime() - ms);

test('the first notification on a pending or failed order delivers', () => {
  assert.equal(decideDelivery({ status: 'pending', deliveredAt: null, updatedAt: ago(1000) }, now), 'first');
  assert.equal(decideDelivery({ status: 'failed', deliveredAt: null, updatedAt: ago(1000) }, now), 'first');
});

test('a repeat on a paid order skips, whether delivered or still in flight', () => {
  assert.equal(decideDelivery({ status: 'paid', deliveredAt: ago(500), updatedAt: ago(500) }, now), 'skip');
  assert.equal(decideDelivery({ status: 'paid', deliveredAt: null, updatedAt: ago(60_000) }, now), 'skip');
  assert.equal(decideDelivery({ status: 'paid', deliveredAt: ago(2 * RETRY_AFTER_MS), updatedAt: ago(2 * RETRY_AFTER_MS) }, now), 'skip');
});

test('a paid order never delivered gets one retry after 15 minutes', () => {
  assert.equal(decideDelivery({ status: 'paid', deliveredAt: null, updatedAt: ago(RETRY_AFTER_MS + 1) }, now), 'retry');
  assert.equal(RETRY_AFTER_MS, 15 * 60 * 1000);
});

test('refunded or missing orders never deliver', () => {
  assert.equal(decideDelivery({ status: 'refunded', deliveredAt: null, updatedAt: ago(RETRY_AFTER_MS * 4) }, now), 'skip');
  assert.equal(decideDelivery(null, now), 'skip');
});

test('the claims are single conditional updates, and the webhook uses them', () => {
  const claim = readFileSync('src/server/orderDelivery.ts', 'utf8');
  assert.match(claim, /inArray\(orders\.status, \['pending', 'failed'\]\)\)\)\s*\.returning/);
  assert.match(claim, /isNull\(orders\.deliveredAt\),\s*lt\(orders\.updatedAt, new Date\(now\.getTime\(\) - RETRY_AFTER_MS\)\)/);
  const hook = readFileSync('src/app/api/stripe/webhook/route.ts', 'utf8');
  assert.match(hook, /const claim = await claimDelivery\(order\.id\);\s*if \(claim === 'skip'\) \{/);
  assert.doesNotMatch(hook, /\.set\(\{ status: 'paid'/);
  assert.match(hook, /\.where\(and\(eq\(orders\.id, order\.id\), eq\(orders\.status, 'pending'\)\)\)/);
  assert.equal((hook.match(/waitUntil\(generateAndEmailReport\(order\.id\)\)/g) ?? []).length, 1);
});
