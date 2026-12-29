/**
 * Where each signed token gets its key. Every kind of token uses its own secret and nothing else:
 *
 *   APP_SESSION_SECRET   app sign-ins            (appTokens.ts), and adding an email on the website (webTokens.ts)
 *   REPORT_LINK_SECRET   paid report downloads   (reportLinks.ts), and email codes (emailCode.ts)
 *   SAMPLE_LINK_SECRET   free sample links       (sampleLinks.ts)
 *   INVITE_LINK_SECRET   invite links            (inviteLinks.ts)
 *
 * There is no fallback to STRIPE_WEBHOOK_SECRET. That value is shared with Stripe and visible to anyone
 * with dashboard access, and leaning on it meant replacing it would silently break sign-ins and links.
 *
 * Sample and invite links used to be signed with a key derived from REPORT_LINK_SECRET. Links already
 * emailed that way keep working until LEGACY_LINKS_UNTIL (their longest life is 30 days); new links
 * always use their own secret. After that date legacyLinkKey returns nothing and can be removed.
 */
import { createHmac } from 'node:crypto';

export type SecretName = 'APP_SESSION_SECRET' | 'REPORT_LINK_SECRET' | 'SAMPLE_LINK_SECRET' | 'INVITE_LINK_SECRET';

export const SIGNING_SECRETS: readonly SecretName[] = ['APP_SESSION_SECRET', 'REPORT_LINK_SECRET', 'SAMPLE_LINK_SECRET', 'INVITE_LINK_SECRET'];

/** Links emailed before the switch were valid for at most 30 days, so the old key is accepted until then. */
export const LEGACY_LINKS_UNTIL_MS = Date.parse('2027-01-28T00:00:00Z');

/** The raw value of one secret, or null when it is missing or too short to be safe. */
export function secretValue(name: SecretName): string | null {
  const v = process.env[name];
  return v && v.length >= 16 ? v : null;
}

/** The key for a token kind that signs with its secret directly. */
export function ownKey(name: SecretName): Buffer | null {
  const v = secretValue(name);
  return v ? Buffer.from(v, 'utf8') : null;
}

/**
 * The key sample and invite links were signed with before they had their own secrets. Checking only,
 * never for new links, and only until LEGACY_LINKS_UNTIL_MS.
 */
export function legacyLinkKey(label: 't3d:sample-links:v1' | 't3d:invite-links:v1', nowMs: number): Buffer | null {
  if (nowMs >= LEGACY_LINKS_UNTIL_MS) return null;
  const report = secretValue('REPORT_LINK_SECRET');
  return report ? createHmac('sha256', report).update(label).digest() : null;
}

/** Names of the signing secrets that are missing, for the health check's log. Never their values. */
export function missingSigningSecrets(): SecretName[] {
  return SIGNING_SECRETS.filter((name) => secretValue(name) === null);
}
