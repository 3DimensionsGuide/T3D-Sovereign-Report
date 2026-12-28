/**
 * POST /api/app/place-search
 * City suggestions while someone types where they were born. Choosing one settles the place, its coordinates and its
 * time zone in a single tap, so no second "is this right?" screen is needed.
 *
 * Body: { query: string, birthDate: "YYYY-MM-DD" }
 * Returns: { places: [{ label, city, region, country, latitude, longitude, timezone, utcOffset }] }
 * An empty list is an ordinary answer (keep typing), not an error. Nothing about the person is saved or logged.
 */

import { NextResponse } from 'next/server';
import { searchPlaces } from '@/server/geocoding';
import { limitRequest } from '@/server/rateLimit';
import { utcOffsetLabel } from '@/lib/app/utcOffset';

export async function POST(request: Request): Promise<NextResponse> {
  const limited = await limitRequest(request, 'placeSearch');
  if (limited) return limited;
  let body: { query?: unknown; birthDate?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid JSON in request body' }, { status: 400 });
  }
  const query = typeof body?.query === 'string' ? body.query.trim() : '';
  const birthDate = typeof body?.birthDate === 'string' ? body.birthDate : '';
  if (query.length < 2 || query.length > 100) {
    return NextResponse.json({ success: false, error: 'Please type at least two letters of the city.' }, { status: 400 });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
    return NextResponse.json({ success: false, error: 'birthDate must be YYYY-MM-DD' }, { status: 400 });
  }
  try {
    const places = (await searchPlaces(query)).map((p) => ({ ...p, utcOffset: utcOffsetLabel(p.timezone, birthDate) }));
    return NextResponse.json({ success: true, data: { places } }, { status: 200, headers: { 'Cache-Control': 'no-store' } });
  } catch (error: unknown) {
    const unavailable = error instanceof Error && error.message === 'PLACE_LOOKUP_UNAVAILABLE';
    if (!unavailable) console.error('[T3D Place Search]', error instanceof Error ? error.message : 'unknown');
    return NextResponse.json(
      { success: false, error: 'City search is unavailable right now. Please try again in a few minutes.' },
      { status: unavailable ? 503 : 500 },
    );
  }
}

export async function OPTIONS(): Promise<NextResponse> {
  return new NextResponse(null, { status: 204, headers: { Allow: 'POST, OPTIONS' } });
}
