/**
 * GET /api/health
 * Says whether the live site can still calculate correctly and reach its database.
 * Safe to call from an uptime monitor. It returns no personal data and no secrets.
 *
 *   200  { ok: true,  engine: 'ok', ephemeris: 'full', database: 'ok', signing: 'ok', ai: 'ok' }
 *   503  { ok: false, ..., ai: 'refused' }                  (the AI key has expired; reports print the standard wording)
 *   503  { ok: false, ..., signing: 'missing' }              (a token secret is not set; see signingSecrets.ts)
 *   503  { ok: false, engine: 'mismatch', database: 'ok' }  (numbers differ from the reference charts)
 */

import { NextResponse } from 'next/server';
import { sql } from 'drizzle-orm';
import { checkAi } from '@/server/askClaude';
import { checkEngine, ephemerisStatus } from '@/server/healthCheck';
import { limitRequest } from '@/server/rateLimit';
import { missingSigningSecrets } from '@/server/signingSecrets';

export const dynamic = 'force-dynamic';

async function checkDatabase(): Promise<'ok' | 'error'> {
  try {
    const { db } = await import('@/server/db');
    await db.execute(sql`select 1`);
    return 'ok';
  } catch (error: unknown) {
    console.error('[Health] Database check failed:', error instanceof Error ? error.message : 'unknown');
    return 'error';
  }
}

export async function GET(request: Request): Promise<NextResponse> {
  const limited = await limitRequest(request, 'health');
  if (limited) return limited;

  const engine = checkEngine();
  const [database, ai] = await Promise.all([checkDatabase(), checkAi()]);
  if (engine.misses.length > 0) console.error('[Health] Numbers differ from the reference charts:', engine.misses.join(', '));

  // Says only whether every signing secret is set. Which ones are missing goes to the log, never the reply.
  const missing = missingSigningSecrets();
  if (missing.length > 0) console.error('[Health] Signing secrets missing or too short:', missing.join(', '));
  const signing = missing.length === 0 ? 'ok' : 'missing';
  // A key or model problem stays until someone fixes it. 'unreachable' usually passes, so it is shown but is no alarm.
  const aiFine = ai === 'ok' || ai === 'unreachable';
  if (ai !== 'ok') console.error('[Health] AI:', ai);
  const ok = engine.status === 'ok' && database === 'ok' && signing === 'ok' && aiFine;
  return NextResponse.json(
    {
      ok,
      engine: engine.status,
      ephemeris: ephemerisStatus(),
      database,
      signing,
      ai,
      version: (process.env.VERCEL_GIT_COMMIT_SHA ?? 'local').slice(0, 7),
    },
    { status: ok ? 200 : 503, headers: { 'Cache-Control': 'no-store' } },
  );
}
