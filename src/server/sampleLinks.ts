/**
 * Signed, expiring links for the free sample chart pages.
 *
 * A link carries a lead number and an expiry, signed with a secret only the server knows:
 *
 *   <leadId>.<expiry>.<signature>
 *
 * It can not be guessed or edited, stops working after it expires, and stops working at once if the
 * person deletes their data (the lead is gone). The signature is made for this purpose only, so a
 * sample link can never be used as a report or invite link, or the other way round.
 *
 * Secret: SAMPLE_LINK_SECRET if set, otherwise derived from REPORT_LINK_SECRET or STRIPE_WEBHOOK_SECRET
 * (the same fallbacks report and invite links use). With none of them, links can not be made or checked.
 */

import { createHmac, timingSafeEqual } from 'node:crypto';

/** The link on the page right after confirming. */
export const SAMPLE_PAGE_LINK_SECONDS = 60 * 60;
/** The link in the email. */
export const SAMPLE_EMAILED_LINK_SECONDS = 30 * 24 * 60 * 60;

function key(): Buffer | null {
  const direct = process.env.SAMPLE_LINK_SECRET;
  if (direct && direct.length >= 16) return Buffer.from(direct, 'utf8');
  for (const name of ['REPORT_LINK_SECRET', 'STRIPE_WEBHOOK_SECRET']) {
    const v = process.env[name];
    if (v && v.length >= 16) return createHmac('sha256', v).update('t3d:sample-links:v1').digest();
  }
  return null;
}

function sign(leadId: number, expiry: number, k: Buffer): string {
  return createHmac('sha256', k).update(`sample:v1:${leadId}:${expiry}`).digest('hex');
}

/** The token for a lead, or null when no secret is configured. */
export function makeSampleToken(
  leadId: number, ttlSeconds: number = SAMPLE_PAGE_LINK_SECONDS, nowMs: number = Date.now(),
): string | null {
  const k = key();
  if (!k || !Number.isInteger(leadId) || leadId < 1) return null;
  const expiry = Math.floor(nowMs / 1000) + ttlSeconds;
  return `${leadId}.${expiry}.${sign(leadId, expiry, k)}`;
}

export type SampleCheck =
  | { ok: true; leadId: number }
  | { ok: false; reason: 'malformed' | 'invalid' | 'expired' | 'unconfigured' };

export function checkSampleToken(token: unknown, nowMs: number = Date.now()): SampleCheck {
  const k = key();
  if (!k) return { ok: false, reason: 'unconfigured' };
  if (typeof token !== 'string') return { ok: false, reason: 'malformed' };
  const m = /^(\d{1,9})\.(\d{1,12})\.([0-9a-f]{64})$/.exec(token);
  if (!m) return { ok: false, reason: 'malformed' };
  const leadId = Number(m[1]);
  const expiry = Number(m[2]);
  const given = Buffer.from(m[3]!, 'hex');
  const wanted = Buffer.from(sign(leadId, expiry, k), 'hex');
  if (leadId < 1 || given.length !== wanted.length || !timingSafeEqual(given, wanted)) return { ok: false, reason: 'invalid' };
  if (expiry < Math.floor(nowMs / 1000)) return { ok: false, reason: 'expired' };
  return { ok: true, leadId };
}

/** The address a person opens to download, or null when no secret is configured. */
export function sampleDownloadUrl(siteUrl: string, leadId: number, ttlSeconds: number): string | null {
  const t = makeSampleToken(leadId, ttlSeconds);
  return t ? `${siteUrl.replace(/\/$/, '')}/api/sample-chart?t=${t}` : null;
}
