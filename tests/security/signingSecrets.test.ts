/**
 * Each token kind signs with its own secret only. Sample and invite links emailed before the switch
 * (signed with a key derived from REPORT_LINK_SECRET) keep working until the cutoff, then stop.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { checkSampleToken } from '../../src/server/sampleLinks';
import { checkInviteToken } from '../../src/server/inviteLinks';
import { LEGACY_LINKS_UNTIL_MS, missingSigningSecrets } from '../../src/server/signingSecrets';

const KEYS = ['APP_SESSION_SECRET', 'REPORT_LINK_SECRET', 'SAMPLE_LINK_SECRET', 'INVITE_LINK_SECRET', 'STRIPE_WEBHOOK_SECRET'] as const;
function withEnv<T>(env: Partial<Record<(typeof KEYS)[number], string>>, run: () => T): T {
  const saved = KEYS.map((k) => [k, process.env[k]] as const);
  for (const k of KEYS) { if (env[k] === undefined) delete process.env[k]; else process.env[k] = env[k]; }
  try { return run(); } finally { for (const [k, v] of saved) { if (v === undefined) delete process.env[k]; else process.env[k] = v; } }
}

const REPORT = 'report-secret-long-enough-0123456789';
const NEW = 'brand-new-own-secret-0123456789abcdef';
const before = Date.parse('2027-01-01T00:00:00Z');
const expiry = Math.floor(Date.parse('2027-01-20T00:00:00Z') / 1000);
const legacyKey = (label: string) => createHmac('sha256', REPORT).update(label).digest();

test('a sample link emailed before the switch works until the cutoff, then stops', () => {
  const sig = createHmac('sha256', legacyKey('t3d:sample-links:v1')).update(`sample:v1:7:${expiry}`).digest('hex');
  const token = `7.${expiry}.${sig}`;
  withEnv({ REPORT_LINK_SECRET: REPORT, SAMPLE_LINK_SECRET: NEW }, () => {
    assert.deepEqual(checkSampleToken(token, before), { ok: true, leadId: 7 });
    assert.deepEqual(checkSampleToken(token, LEGACY_LINKS_UNTIL_MS), { ok: false, reason: 'invalid' });
  });
});

test('an invite link emailed before the switch works until the cutoff, then stops', () => {
  const sig = createHmac('sha256', legacyKey('t3d:invite-links:v1')).update(`invite:v1:7:3:${expiry}`).digest('hex');
  const token = `7.3.${expiry}.${sig}`;
  withEnv({ REPORT_LINK_SECRET: REPORT, INVITE_LINK_SECRET: NEW }, () => {
    assert.equal(checkInviteToken(token, before).ok, true);
    assert.deepEqual(checkInviteToken(token, LEGACY_LINKS_UNTIL_MS), { ok: false, reason: 'invalid' });
  });
});

test('the cutoff is 30 days after the switch', () => {
  assert.equal(new Date(LEGACY_LINKS_UNTIL_MS).toISOString(), '2027-01-28T00:00:00.000Z');
});

test('missing secrets are named for the log, short ones count as missing, values never appear', () => {
  withEnv({ APP_SESSION_SECRET: NEW, REPORT_LINK_SECRET: REPORT, SAMPLE_LINK_SECRET: 'short' }, () => {
    assert.deepEqual(missingSigningSecrets(), ['SAMPLE_LINK_SECRET', 'INVITE_LINK_SECRET']);
  });
  const health = readFileSync('src/app/api/health/route.ts', 'utf8');
  assert.match(health, /const signing = missing\.length === 0 \? 'ok' : 'missing';/);
  assert.match(health, /signing === 'ok'/);
});

test('no token code falls back to the Stripe webhook secret', () => {
  for (const f of ['appTokens', 'reportLinks', 'sampleLinks', 'inviteLinks', 'emailCode']) {
    assert.doesNotMatch(readFileSync(`src/server/${f}.ts`, 'utf8'), /process\.env|STRIPE_WEBHOOK_SECRET/, f);
  }
});
