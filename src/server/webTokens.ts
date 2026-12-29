/**
 * The pass the website gets with a calculation, so an email address can be added to that chart afterwards.
 *
 *   <leadId>.<epoch>.<expiry>.<signature>
 *
 * Lead numbers run 1, 2, 3 …, so a number alone must never be enough: without this, anyone could put their own
 * address on a stranger's chart and have the chart pages sent to themselves. Only the browser that just entered
 * the birth details holds one. It opens nothing else. It is signed with the app's secret under a name of its own,
 * so it can not stand in for an app session, nor a session for it. It lasts a day, and "delete my data" ends it.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';
import { ownKey } from '@/server/signingSecrets';

export const WEB_EMAIL_SECONDS = 24 * 60 * 60;

function sign(leadId: number, epoch: number, expiry: number, key: Buffer): string {
  return createHmac('sha256', key).update(`web-email:v1:${leadId}:${epoch}:${expiry}`).digest('hex');
}

export function makeWebEmailToken(leadId: number, epoch: number, nowMs: number = Date.now()): string | null {
  const key = ownKey('APP_SESSION_SECRET');
  if (!key || !Number.isInteger(leadId) || leadId < 1 || !Number.isInteger(epoch) || epoch < 1) return null;
  const expiry = Math.floor(nowMs / 1000) + WEB_EMAIL_SECONDS;
  return `${leadId}.${epoch}.${expiry}.${sign(leadId, epoch, expiry, key)}`;
}

export type WebEmailCheck =
  | { ok: true; leadId: number; epoch: number }
  | { ok: false; reason: 'malformed' | 'invalid' | 'expired' | 'unconfigured' };

/** Checks shape, signature and expiry. The caller still has to match the epoch against the row. */
export function checkWebEmailToken(token: unknown, nowMs: number = Date.now()): WebEmailCheck {
  const key = ownKey('APP_SESSION_SECRET');
  if (!key) return { ok: false, reason: 'unconfigured' };
  const m = typeof token === 'string' ? /^(\d{1,9})\.(\d{1,9})\.(\d{1,12})\.([0-9a-f]{64})$/.exec(token) : null;
  if (!m) return { ok: false, reason: 'malformed' };
  const [leadId, epoch, expiry] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (!timingSafeEqual(Buffer.from(m[4]!, 'hex'), Buffer.from(sign(leadId, epoch, expiry, key), 'hex'))) return { ok: false, reason: 'invalid' };
  if (expiry < Math.floor(nowMs / 1000)) return { ok: false, reason: 'expired' };
  return { ok: true, leadId, epoch };
}
