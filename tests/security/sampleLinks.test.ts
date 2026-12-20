import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkSampleToken, makeSampleToken, sampleDownloadUrl } from '../../src/server/sampleLinks';
import { checkInviteToken } from '../../src/server/inviteLinks';
import { checkReportToken } from '../../src/server/reportLinks';

const NOW = Date.UTC(2026, 11, 20, 12, 0, 0);
const SECRET = 'test-secret-with-enough-length-1234567890';
const KEYS = ['SAMPLE_LINK_SECRET', 'INVITE_LINK_SECRET', 'REPORT_LINK_SECRET', 'STRIPE_WEBHOOK_SECRET'] as const;

function withEnv<T>(env: Partial<Record<(typeof KEYS)[number], string>>, run: () => T): T {
  const saved = KEYS.map((k) => process.env[k]);
  for (const k of KEYS) delete process.env[k];
  Object.assign(process.env, env);
  try {
    return run();
  } finally {
    KEYS.forEach((k, i) => { if (saved[i] === undefined) delete process.env[k]; else process.env[k] = saved[i]; });
  }
}

test('a fresh sample link is accepted and names its lead', () => {
  withEnv({ SAMPLE_LINK_SECRET: SECRET }, () => {
    const t = makeSampleToken(42, 3600, NOW)!;
    assert.deepEqual(checkSampleToken(t, NOW + 1000), { ok: true, leadId: 42 });
  });
});

test('a link stops working when it expires', () => {
  withEnv({ SAMPLE_LINK_SECRET: SECRET }, () => {
    const t = makeSampleToken(42, 3600, NOW)!;
    assert.deepEqual(checkSampleToken(t, NOW + 3601 * 1000), { ok: false, reason: 'expired' });
  });
});

test('changing the lead or the expiry breaks the signature', () => {
  withEnv({ SAMPLE_LINK_SECRET: SECRET }, () => {
    const [id, expiry, sig] = makeSampleToken(42, 3600, NOW)!.split('.');
    for (const t of [`43.${expiry}.${sig}`, `${id}.${Number(expiry) + 99999}.${sig}`]) {
      assert.deepEqual(checkSampleToken(t, NOW), { ok: false, reason: 'invalid' });
    }
  });
});

test('junk is refused without throwing', () => {
  withEnv({ SAMPLE_LINK_SECRET: SECRET }, () => {
    for (const t of [undefined, null, 5, '', 'abc', '1.2.3', `1.2.${'z'.repeat(64)}`]) {
      assert.equal(checkSampleToken(t, NOW).ok, false);
    }
  });
});

test('a sample link is not a report or invite link, and the reverse', () => {
  withEnv({ SAMPLE_LINK_SECRET: SECRET, INVITE_LINK_SECRET: SECRET, REPORT_LINK_SECRET: SECRET }, () => {
    const t = makeSampleToken(42, 3600, NOW)!;
    const [, expiry, sig] = t.split('.');
    assert.notEqual(checkReportToken(42, `${expiry}.${sig}`, NOW), 'ok');
    assert.equal(checkInviteToken(`42.0.${expiry}.${sig}`, NOW).ok, false);
  });
});

test('with no secret, nothing can be made or checked', () => {
  withEnv({}, () => {
    assert.equal(makeSampleToken(42, 3600, NOW), null);
    assert.deepEqual(checkSampleToken('1.2.' + 'a'.repeat(64), NOW), { ok: false, reason: 'unconfigured' });
    assert.equal(sampleDownloadUrl('https://x.test', 42, 3600), null);
  });
});

test('the report secret is enough to sign sample links', () => {
  withEnv({ REPORT_LINK_SECRET: SECRET }, () => {
    const t = makeSampleToken(9, 3600, NOW)!;
    assert.equal(checkSampleToken(t, NOW).ok, true);
  });
});

test('the download address carries the token on the sample route', () => {
  withEnv({ SAMPLE_LINK_SECRET: SECRET }, () => {
    const url = sampleDownloadUrl('https://www.3dimensions.guide/', 5, 3600)!;
    assert.match(url, /^https:\/\/www\.3dimensions\.guide\/api\/sample-chart\?t=5\.\d+\.[0-9a-f]{64}$/);
  });
});
