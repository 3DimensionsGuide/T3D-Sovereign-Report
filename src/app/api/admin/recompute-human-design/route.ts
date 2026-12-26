/**
 * ADMIN — Recompute a lead's stored Human Design result
 *
 * The Advanced/Sovereign Report generator never recomputes a chart at
 * render time — it reads lead.results.humanDesign straight out of the
 * DB, which was written once, at the moment the calculator originally
 * ran (see /api/calculate-t3d, which stores calculateHumanDesign()'s
 * full return value verbatim). A lead calculated before a fix to that
 * engine landed keeps the old, now-incorrect result forever, even
 * though the live calculator — which always runs current code — gives
 * the right answer for the exact same birth data.
 *
 * This surfaced concretely: a buyer's Advanced Sovereign Report showed
 * a Human Design Profile that didn't match what the live site
 * calculator computes for the same birth data — a stale stored record,
 * not a live calculation bug.
 *
 * This route exists as a browser-triggerable version of
 * scripts/recompute-human-design.ts: that script only reaches whatever
 * database DATABASE_URL points to wherever it's *run*, and a real
 * buyer's lead lives in the PRODUCTION database — not the local dev
 * one most of this codebase is built against. Deployed, this route
 * runs with the production DATABASE_URL automatically, so hitting its
 * URL in a browser reaches the real record.
 *
 * SECURITY: this can both read a buyer's full chart data and write to
 * the leads table, so it's gated behind ADMIN_RECOMPUTE_SECRET — set
 * that env var (any long random string) in the deployment's
 * environment variables before this route will do anything.
 *
 * Nothing sensitive travels in the address: the route answers POST only,
 * the secret goes in an "Authorization: Bearer <secret>" header (checked
 * in constant time by @/server/adminAuth), and the lead's email or id
 * goes in the JSON body. That keeps secrets and customer emails out of
 * browser history and request logs, and a link preview can never write.
 * A GET (for example the old ?secret= address in a browser) gets a 405
 * that explains how to call it, and reads nothing.
 *
 * Usage from Terminal (T3D_ADMIN holds the value of ADMIN_RECOMPUTE_SECRET):
 *
 *   curl -s -X POST https://www.3dimensions.guide/api/admin/recompute-human-design \
 *     -H "Authorization: Bearer $T3D_ADMIN" -H "Content-Type: application/json" \
 *     -d '<body>'
 *
 * Bodies:
 *   {"email":"someone@example.com"}              dry run: stored vs. fresh diff, writes nothing
 *   {"id":8}                                      dry run by lead id
 *   {"email":"someone@example.com","apply":true}  overwrite results.humanDesign where it differs
 *                                                 (never touches astrology or numerology)
 *   {"scan":true}                                 read-only: list every lead whose meaningful
 *                                                 Human Design fields differ from the engine
 *   {"id":2,"relocate":true}                      re-geocode the stored city/country and show
 *                                                 what would change, writes nothing
 *   {"id":2,"relocate":true,"apply":true}         write the corrected birthData.place plus fresh
 *                                                 results.humanDesign and results.astrology
 *
 * RELOCATE MODE is for early leads written while GEONAMES_USERNAME wasn't
 * set, when /api/calculate-t3d's geocoding silently fell back to New York
 * City coordinates (see @/server/geocoding). That makes both the stored
 * Human Design and astrology results wrong, since both read the same
 * birthPlace coordinates. results.numerology is untouched either way —
 * it's derived from name and birth date only, never location.
 */
import { NextResponse } from 'next/server';
import { db } from '@/server/db';
import { leads } from '@/server/db/schema';
import type { Lead } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { calculateHumanDesign } from '@/server/engines/human_design';
import { calculateAstrology } from '@/server/engines/astrology';
import { resolveGeoAndTimezone } from '@/server/geocoding';
import { limitRequest } from '@/server/rateLimit';
import { isBlankedLead } from '@/server/dataDeletion';
import { checkAdminSecret } from '@/server/adminAuth';

type BirthData = {
  date: string;
  time: string;
  place: { city: string; country: string; latitude: number; longitude: number; timezone: string };
};

type HumanDesignResults = {
  astrology: Record<string, unknown>;
  numerology: Record<string, unknown>;
  humanDesign: Record<string, unknown>;
};

// Plain JSON.stringify compares by key INSERTION order, not value --
// {a:1,b:2} and {b:2,a:1} stringify to different text despite being the
// same object, and that's exactly the shape stored.results.humanDesign
// vs. a freshly recomputed one take (different code paths built the same
// gate/channel objects with their keys in different order). Sort keys
// recursively before comparing so this only flags an actual value
// difference, not key order.
function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    const keys = Object.keys(obj).sort();
    return `{${keys.map(k => `${JSON.stringify(k)}:${stableStringify(obj[k])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

function diffFields(oldObj: Record<string, unknown>, newObj: Record<string, unknown>): string[] {
  const keys = new Set([...Object.keys(oldObj ?? {}), ...Object.keys(newObj ?? {})]);
  const changed: string[] = [];
  for (const key of keys) {
    if (stableStringify(oldObj?.[key]) !== stableStringify(newObj?.[key])) changed.push(key);
  }
  return changed;
}

// A lead's coordinates are "the same place" for repair purposes if
// they're within ~11 meters (0.0001 degrees) of each other -- re-querying
// the same city name against GeoNames twice should return identical
// results, but this avoids flagging a repair as needed over float noise.
const SAME_LOCATION_EPSILON = 0.0001;

async function handleRelocate(
  row: Lead,
  apply: boolean,
): Promise<Record<string, unknown>> {
  const bd = row.birthData as BirthData;
  if (!bd?.date || !bd?.time || !bd?.place?.city || !bd?.place?.country) {
    return { leadId: row.id, email: row.email, error: 'birthData missing or malformed', birthData: row.birthData };
  }

  let regeocoded: { latitude: number; longitude: number; timezone: string };
  try {
    regeocoded = await resolveGeoAndTimezone(bd.place.city, bd.place.country, bd.date);
  } catch (err) {
    return { leadId: row.id, email: row.email, error: `re-geocoding failed: ${(err as Error).message}` };
  }

  const samePlace =
    Math.abs(regeocoded.latitude  - bd.place.latitude)  < SAME_LOCATION_EPSILON &&
    Math.abs(regeocoded.longitude - bd.place.longitude) < SAME_LOCATION_EPSILON &&
    regeocoded.timezone === bd.place.timezone;

  const base = {
    leadId: row.id,
    name: `${row.firstName} ${row.lastName}`,
    email: row.email,
    createdAt: row.createdAt,
    storedPlace: bd.place,
    regeocodedPlace: regeocoded,
  };

  if (samePlace) {
    return {
      ...base,
      samePlace: true,
      applied: false,
      note: 'Re-geocoding this lead\'s stored city/country returns the same coordinates already on file — no relocation needed.',
    };
  }

  const results = (row.results ?? { astrology: {}, numerology: {}, humanDesign: {} }) as HumanDesignResults;

  let freshHD: Record<string, unknown>;
  let freshAstrology: Record<string, unknown>;
  try {
    const engineInput = {
      birthDate: bd.date,
      birthTime: bd.time,
      latitude:  regeocoded.latitude,
      longitude: regeocoded.longitude,
      timezone:  regeocoded.timezone,
    };
    freshHD = calculateHumanDesign(engineInput) as unknown as Record<string, unknown>;
    freshAstrology = calculateAstrology(engineInput) as unknown as Record<string, unknown>;
  } catch (err) {
    return { ...base, samePlace: false, error: `recomputation failed: ${(err as Error).message}` };
  }

  let applied = false;
  if (apply) {
    const newBirthData: BirthData = {
      ...bd,
      place: { ...bd.place, ...regeocoded },
    };
    const newResults: HumanDesignResults = { ...results, humanDesign: freshHD, astrology: freshAstrology };
    await db.update(leads)
      .set({ birthData: newBirthData, results: newResults, updatedAt: new Date() })
      .where(eq(leads.id, row.id));
    applied = true;
  }

  return {
    ...base,
    samePlace: false,
    storedProfile: (results.humanDesign ?? {})['profile'],
    freshProfile: freshHD['profile'],
    storedIncarnationCross: (results.humanDesign ?? {})['incarnationCross'],
    freshIncarnationCross: freshHD['incarnationCross'],
    applied,
    note: apply
      ? 'birthData.place, results.humanDesign, and results.astrology were all updated to the re-geocoded coordinates. results.numerology was left untouched (it never depends on location).'
      : 'Coordinates differ from what\'s stored — add "apply":true to write the correction (updates birthData.place, results.humanDesign, and results.astrology).',
  };
}

async function handleRecompute(
  row: Lead,
  apply: boolean,
): Promise<Record<string, unknown>> {
  const bd = row.birthData as BirthData;
  if (!bd?.date || !bd?.time || !bd?.place) {
    return { leadId: row.id, email: row.email, error: 'birthData missing or malformed', birthData: row.birthData };
  }

  const results = (row.results ?? { astrology: {}, numerology: {}, humanDesign: {} }) as HumanDesignResults;
  const storedHD = results.humanDesign ?? {};

  let freshHD: Record<string, unknown>;
  try {
    freshHD = calculateHumanDesign({
      birthDate: bd.date,
      birthTime: bd.time,
      latitude: bd.place.latitude,
      longitude: bd.place.longitude,
      timezone: bd.place.timezone,
    }) as unknown as Record<string, unknown>;
  } catch (err) {
    return { leadId: row.id, email: row.email, error: `recomputation failed: ${(err as Error).message}` };
  }

  const changedFields = diffFields(storedHD, freshHD);
  const matches = changedFields.length === 0;

  let applied = false;
  if (apply && !matches) {
    const newResults: HumanDesignResults = { ...results, humanDesign: freshHD };
    await db.update(leads)
      .set({ results: newResults, updatedAt: new Date() })
      .where(eq(leads.id, row.id));
    applied = true;
  }

  return {
    leadId: row.id,
    name: `${row.firstName} ${row.lastName}`,
    email: row.email,
    createdAt: row.createdAt,
    birthData: bd,
    matches,
    changedFields,
    stored: storedHD,
    fresh: freshHD,
    applied,
    note: matches
      ? 'Stored results.humanDesign already agrees with the current engine — no change needed.'
      : apply
        ? 'results.humanDesign updated. astrology and numerology were left untouched.'
        : 'Mismatch found but not applied — add "apply":true to write it.',
  };
}

/** Anything sensitive travels in the header and body of a POST, so a GET only explains how to call it. */
export async function GET(): Promise<NextResponse> {
  return NextResponse.json(
    { error: 'Use POST, with the secret in an "Authorization: Bearer <secret>" header and the lead in a JSON body.' },
    { status: 405, headers: { Allow: 'POST' } },
  );
}

type AdminBody = { email?: unknown; id?: unknown; apply?: unknown; relocate?: unknown; scan?: unknown };

export async function POST(request: Request): Promise<NextResponse> {
  const limited = await limitRequest(request, 'admin');
  if (limited) return limited;

  const auth = checkAdminSecret(request, process.env.ADMIN_RECOMPUTE_SECRET);
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status });

  let body: AdminBody = {};
  try {
    const parsed: unknown = await request.json();
    if (parsed && typeof parsed === 'object') body = parsed as AdminBody;
  } catch {
    return NextResponse.json({ error: 'Send a JSON body, for example {"email":"someone@example.com"}.' }, { status: 400 });
  }

  if (body.scan === true) {
    const all = await db.select().from(leads);
    const MEANINGFUL = ['type', 'authority', 'profile', 'strategy', 'notSelf', 'incarnationCross', 'definedCenters', 'undefinedCenters', 'activeChannels'];
    const affected: Record<string, unknown>[] = [];
    let errors = 0;
    let blanked = 0;
    for (const row of all) {
      // A deleted record still holds placeholder birth data, which the engines will cheerfully
      // turn into a chart. Comparing that against the empty result stored reports a difference
      // for every field, every time, for every deleted row — noise that buries a real finding.
      if (isBlankedLead(row)) { blanked++; continue; }
      const bd = row.birthData as BirthData;
      const stored = ((row.results ?? {}) as HumanDesignResults).humanDesign ?? {};
      if (!bd?.date || !bd?.time || !bd?.place) { errors++; continue; }
      try {
        const fresh = calculateHumanDesign({
          birthDate: bd.date, birthTime: bd.time,
          latitude: bd.place.latitude, longitude: bd.place.longitude, timezone: bd.place.timezone,
        }) as unknown as Record<string, unknown>;
        const changed = MEANINGFUL.filter(k => stableStringify(stored[k]) !== stableStringify(fresh[k]));
        if (changed.length > 0) {
          affected.push({
            leadId: row.id, name: `${row.firstName} ${row.lastName}`, email: row.email,
            changed,
            storedType: stored['type'], freshType: fresh['type'],
            storedAuthority: stored['authority'], freshAuthority: fresh['authority'],
          });
        }
      } catch { errors++; }
    }
    return NextResponse.json({
      mode: 'scan',
      totalLeads: all.length,
      checked: all.length - blanked,
      blanked,
      affectedCount: affected.length,
      errors,
      affected,
    });
  }

  const emailParam = typeof body.email === 'string' && body.email.trim() ? body.email.trim().toLowerCase() : null;
  const idParam = typeof body.id === 'number' && Number.isInteger(body.id) && body.id > 0 ? body.id : null;
  const apply = body.apply === true;
  const relocate = body.relocate === true;

  if (!emailParam && !idParam) {
    return NextResponse.json(
      { error: 'Put "email" or a numeric "id" in the JSON body to identify the lead.' },
      { status: 400 },
    );
  }

  const rows = idParam
    ? await db.select().from(leads).where(eq(leads.id, idParam))
    : await db.select().from(leads).where(eq(leads.email, emailParam!));

  if (rows.length === 0) {
    return NextResponse.json({ matched: 0, leads: [] }, { status: 200 });
  }

  const out: Record<string, unknown>[] = [];
  for (const row of rows) {
    out.push(relocate ? await handleRelocate(row, apply) : await handleRecompute(row, apply));
  }

  return NextResponse.json(
    { matched: rows.length, mode: `${relocate ? 'relocate' : 'recompute'}/${apply ? 'apply' : 'dry-run'}`, leads: out },
    { status: 200 },
  );
}
