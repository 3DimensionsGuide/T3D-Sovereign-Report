/**
 * The secret check for admin routes. The secret travels only in the Authorization header
 * ("Bearer <secret>"), never in the address, so it stays out of browser history and request logs.
 * The comparison runs in constant time.
 */
import { createHash, timingSafeEqual } from 'node:crypto';

export type AdminCheck =
  | { ok: true }
  | { ok: false; status: 401 | 500; error: string };

/** Hashing both sides first gives equal-length buffers, so timingSafeEqual never throws or leaks length. */
function sameSecret(given: string, expected: string): boolean {
  const a = createHash('sha256').update(given).digest();
  const b = createHash('sha256').update(expected).digest();
  return timingSafeEqual(a, b);
}

export function checkAdminSecret(request: Request, expected: string | undefined): AdminCheck {
  if (!expected) {
    return { ok: false, status: 500, error: 'ADMIN_RECOMPUTE_SECRET is not set in this deployment\'s environment variables.' };
  }
  const header = request.headers.get('authorization') ?? '';
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  if (!match || !sameSecret(match[1]!.trim(), expected)) {
    return { ok: false, status: 401, error: 'Missing or incorrect secret. Send it as an "Authorization: Bearer <secret>" header.' };
  }
  return { ok: true };
}
