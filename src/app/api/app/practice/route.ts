/**
 * POST /api/app/practice
 * Wording for the app's Practice tab: the Decision Protocol for the person's
 * Authority and the Seven-Day Experiment for their Type. The person's own
 * answers never leave their phone.
 *
 * Body: { localDate?: "YYYY-MM-DD" }
 *
 * Auth: an Authorization: Bearer header carrying the app's session token. See
 * src/server/appAuth.ts — there is no email address in any app request any more.
 */

import { NextResponse } from 'next/server';
import { buildPractice } from '@/lib/app/practice';
import { calculateDayNumerology } from '@/server/engines/dayNumerology';
import { calculateDailySky, type NatalSkyPoints } from '@/server/engines/dailySky';
import type { AstrologyResult } from '@/server/engines/types';
import { todayLight, type TodayLight } from '@/lib/app/practiceSignal';
import { limitRequest } from '@/server/rateLimit';
import { authenticateApp } from '@/server/appAuth';

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

/** Today's Stoplight from the chart's own points, or null when the chart lacks them. Never throws. */
function readTodayLight(astrology: AstrologyResult | undefined): TodayLight | null {
  try {
    const t = astrology?.tropical;
    if (
      !t || !isNumber(t.sun?.longitude) || !isNumber(t.moon?.longitude) || !isNumber(t.mercury?.longitude) ||
      !isNumber(t.venus?.longitude) || !isNumber(t.mars?.longitude) || !isNumber(t.jupiter?.longitude) ||
      !isNumber(t.saturn?.longitude) || !isNumber(t.houses?.ascendant) || !isNumber(t.houses?.mc)
    ) {
      return null;
    }
    const natal: NatalSkyPoints = {
      sun: t.sun.longitude, moon: t.moon.longitude, mercury: t.mercury.longitude,
      venus: t.venus.longitude, mars: t.mars.longitude, jupiter: t.jupiter.longitude,
      saturn: t.saturn.longitude, ascendant: t.houses.ascendant, midheaven: t.houses.mc,
    };
    return todayLight(calculateDailySky(natal, new Date()));
  } catch (error: unknown) {
    console.error('[T3D Practice Signal Error]', error);
    return null;
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  const limited = await limitRequest(request, 'app');
  if (limited) return limited;
  try {
    const auth = await authenticateApp(request);
    if (!auth.ok) return auth.response;
    const lead = auth.lead;

    let body: { localDate?: unknown };
    try {
      body = (await request.json()) as typeof body;
    } catch {
      return NextResponse.json({ success: false, error: 'Invalid JSON in request body' }, { status: 400 });
    }

    const localDate =
      typeof body.localDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.localDate) && !Number.isNaN(Date.parse(body.localDate))
        ? body.localDate
        : null;

    const results = lead.results as unknown as {
      humanDesign?: { type?: string; authority?: string };
      numerology?: { lifePath?: number };
      astrology?: AstrologyResult;
    } | null;
    const birthDate = (lead.birthData as { date?: string } | null)?.date;

    let personalYear: number | null = null;
    if (localDate && birthDate && /^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
      personalYear = calculateDayNumerology(birthDate, localDate).personalYear;
    }

    const lifePath = results?.numerology?.lifePath;
    const data = buildPractice(
      { type: results?.humanDesign?.type ?? null, authority: results?.humanDesign?.authority ?? null },
      {
        lifePath: typeof lifePath === 'number' && Number.isFinite(lifePath) ? lifePath : null,
        personalYear,
        sunSign: results?.astrology?.tropical?.sun?.sign ?? null,
        todaySignal: readTodayLight(results?.astrology),
      },
    );

    return NextResponse.json({ success: true, data }, { status: 200, headers: { 'Cache-Control': 'no-store' } });
  } catch (error: unknown) {
    console.error('[T3D Practice Error]', error);
    return NextResponse.json(
      { success: false, error: 'Could not load your practice. Please try again.' },
      { status: 500 },
    );
  }
}
