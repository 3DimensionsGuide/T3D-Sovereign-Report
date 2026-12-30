/**
 * POST /api/calculate-t3d
 * Secure server-side calculation endpoint for the T3D Sovereign Calculator.
 *
 * Geocoding and timezone resolution (including the GEONAMES_USERNAME
 * fallback behavior) live in @/server/geocoding, shared with the admin
 * repair route that re-geocodes an already-written lead.
 */

import { strategyFor } from '@/lib/app/strategy';
import { buildResultSummary } from '@/lib/app/resultSummary';
import { computeLifePath } from '@/lib/report/schema/normalize';
import { NextResponse } from 'next/server';
import { db }    from '@/server/db';
import { and, eq, isNull, sql } from 'drizzle-orm';
import { leads } from '@/server/db/schema';
import { findExistingLead, type StoredLead } from '@/server/leadMatch';
import { issueOptInCode } from '@/server/optInCode';
import { calculateNumerology }  from '@/server/engines/numerology';
import { calculateAstrology }   from '@/server/engines/astrology';
import { calculateHumanDesign } from '@/server/engines/human_design';
import { resolveGeoAndTimezone, resolveTimezoneAt, PLACE_LOOKUP_UNAVAILABLE, PLACE_NOT_FOUND } from '@/server/geocoding';
import type { T3DCalculatorInput } from '@/server/engines/types';
import { limitRequest } from '@/server/rateLimit';
import { makeAppSessionToken } from '@/server/appTokens';
import { makeWebEmailToken } from '@/server/webTokens';
import { ENGINE_VERSION } from '@/server/engines/version';
import { validateInput } from '@/server/calculatorInput';
import { sampleDownloadUrl, SAMPLE_EMAILED_LINK_SECONDS, SAMPLE_PAGE_LINK_SECONDS } from '@/server/sampleLinks';
import { sendSampleChartEmail } from '@/lib/email/sendSampleChartEmail';

// ─── ROUTE HANDLER ────────────────────────────────────────────────────────────
export async function POST(
  request: Request,
): Promise<NextResponse> {
  const limited = await limitRequest(request, 'calculate');
  if (limited) return limited;
  try {
    // 1. Parse body
    let body: T3DCalculatorInput;
    try {
      body = await request.json() as T3DCalculatorInput;
    } catch {
      return NextResponse.json({ success: false, error: 'Invalid JSON in request body' }, { status: 400 });
    }

    // 2. Validate
    const validationError = validateInput(body);
    if (validationError) {
      return NextResponse.json({ success: false, error: validationError }, { status: 400 });
    }

    // 3. Resolve coordinates — use provided values or geocode
    //
    //    Tested for being a number rather than for being truthy: longitude 0 runs through Greenwich
    //    and latitude 0 along the equator, and a falsy test threw away a place the person had
    //    already confirmed and looked it up again, possibly landing somewhere else.
    //    Three ways a place arrives, in order of how much is already known:
    //
    //      coordinates and zone   the app's confirm-your-place step, which sends all three
    //      coordinates only       the website, reading them off the place the person picked from
    //                             Google's own list; only the zone is still to find, and a point
    //                             has exactly one, so nothing is searched for by name
    //      a name only            typed by hand, or Google unavailable. The only path that has to
    //                             guess which place was meant, and the one that can guess wrong.
    //
    //    Coordinates are tested for being finite numbers rather than for being truthy: longitude 0
    //    runs through Greenwich and latitude 0 along the equator, and a falsy test threw away a
    //    place the person had already confirmed.
    const place = body.birthPlace;
    const haveCoordinates =
      typeof place.latitude === 'number' && Number.isFinite(place.latitude) &&
      typeof place.longitude === 'number' && Number.isFinite(place.longitude);
    const haveZone = typeof place.timezone === 'string' && place.timezone.trim().length > 0;

    const { latitude, longitude, timezone } = haveCoordinates
      ? {
          latitude: place.latitude!,
          longitude: place.longitude!,
          timezone: haveZone ? place.timezone! : await resolveTimezoneAt(place.latitude!, place.longitude!),
        }
      : await resolveGeoAndTimezone(place.city, place.country, body.birthDate);

    const birthTime = body.birthTime?.trim() || '12:00';

    // 4. Run all three engines
    const numerologyResults  = calculateNumerology({
      firstName:  body.firstName.trim(),
      middleName: body.middleName?.trim(),
      lastName:   body.lastName.trim(),
      birthDate:  body.birthDate,
    });

    const astrologyResults = calculateAstrology({
      birthDate: body.birthDate,
      birthTime,
      latitude,
      longitude,
      timezone,
    });

    const humanDesignResults = calculateHumanDesign({
      birthDate: body.birthDate,
      birthTime,
      latitude,
      longitude,
      timezone,
    });

    // 5. Save the lead. The same person (same email, name, birth date, time and
    //    place) keeps one record; a calculation for them refreshes it.
    //    Null when the address is coming later; see validateInput above.
    const email = body.email?.trim().toLowerCase() || null;

    // Where they came from. Written once: an existing lead keeps the source it already has, and
    // only a lead with none can gain one. Overwriting with the latest visit is how attribution
    // becomes a lie — somebody found through a post who later types the address would lose the
    // credit to 'direct'.
    const source = body.source?.trim().slice(0, 120) || null;
    const sourceDetail = body.sourceDetail?.trim().slice(0, 200) || null;
    const birthData = {
      date:  body.birthDate,
      time:  birthTime,
      timeKnown: !!body.birthTime?.trim(),
      place: {
        city:      body.birthPlace.city,
        country:   body.birthPlace.country,
        latitude,
        longitude,
        timezone,
      },
    };
    const results = {
      astrology:   astrologyResults   as unknown as Record<string, unknown>,
      numerology:  numerologyResults  as unknown as Record<string, unknown>,
      humanDesign: humanDesignResults as unknown as Record<string, unknown>,
    };

    // Narrowing before the full identity check, so the scan is small. With an address that is
    // the indexed email column. Without one there is nothing to match on but the surname, which
    // leads_anon_idx covers for exactly these rows — case-folded, because identity ignores case.
    const candidates = email
      ? await db.select().from(leads).where(eq(leads.email, email))
      : await db.select().from(leads).where(and(
          isNull(leads.email),
          sql`lower(${leads.lastName}) = ${body.lastName.trim().toLowerCase()}`,
        ));
    const existing = findExistingLead(candidates as unknown as StoredLead[], {
      email,
      firstName:  body.firstName,
      middleName: body.middleName,
      lastName:   body.lastName,
      birthDate:  body.birthDate,
      birthTime,
      city:       body.birthPlace.city,
      country:    body.birthPlace.country,
    });

    let leadId: number | undefined;
    let sessionEpoch = 1;
    if (existing) {
      const updated = await db.update(leads).set({
        firstName:  body.firstName.trim(),
        lastName:   body.lastName.trim(),
        middleName: body.middleName?.trim() ?? null,
        birthData,
        results,
        engineVersion: ENGINE_VERSION,
        // COALESCE, not assignment: whatever is already there wins. A lead written before this
        // column existed can still gain its first source; one that has a source never changes.
        source: sql`COALESCE(${leads.source}, ${source})`,
        sourceDetail: sql`COALESCE(${leads.sourceDetail}, ${sourceDetail})`,
        updatedAt:  new Date(),
      }).where(eq(leads.id, existing.id)).returning({ id: leads.id, sessionEpoch: leads.sessionEpoch });
      leadId = existing.id;
      sessionEpoch = updated[0]?.sessionEpoch ?? 1;
    } else {
      const inserted = await db.insert(leads).values({
        email,
        firstName:  body.firstName.trim(),
        lastName:   body.lastName.trim(),
        middleName: body.middleName?.trim() ?? null,
        birthData,
        results,
        engineVersion: ENGINE_VERSION,
        source,
        sourceDetail,
      }).returning({ id: leads.id, sessionEpoch: leads.sessionEpoch });
      leadId = inserted[0]?.id;
      sessionEpoch = inserted[0]?.sessionEpoch ?? 1;
    }
    if (!leadId) throw new Error('Database write returned no ID.');

    // 5a. A session token for the T3D app, which asks for one with wantSession.
    //
    //     This is the only place a token is ever made, and it is only ever made for the row this
    //     request just wrote — so there is no endpoint anywhere that will trade an email address
    //     for someone else's chart. An app that has lost its token recalculates from the birth
    //     details it already holds, which lands here and gets a fresh one.
    //
    //     The website's own calculator does not ask for a session and so is not sent one. It gets a pass that
    //     can do one thing, add an email address to this chart (webTokens.ts), because it shows the results first.
    const sessionToken = body.wantSession === true ? makeAppSessionToken(leadId, sessionEpoch) : null;
    const emailToken = body.wantSession === true ? null : makeWebEmailToken(leadId, sessionEpoch);

    // 5b. Marketing opt-in is only recorded after the person types back an emailed code.
    //     Ticking the box here just sends the code. With no address there is nowhere to send
    //     it: the app ticks the box at the same moment it gives the address, one step later.
    let optInCode: 'not-requested' | 'sent' | 'failed' | 'already-opted-in' = 'not-requested';
    if (body.emailOptIn === true && email) {
      const issued = await issueOptInCode(leadId, email);
      optInCode = issued === 'sent' ? 'sent' : issued === 'already-opted-in' ? 'already-opted-in' : 'failed';
    }

    // 5c. Someone already on the list needs no code, so they get their free chart pages straight
    //     away: a button on the page and the same link by email. The pages are built from the chart
    //     this very request just stored, so the link opens nothing the visitor did not just enter.
    let sampleUrl: string | null = null;
    if (optInCode === 'already-opted-in') {
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
      const pageUrl = sampleDownloadUrl(siteUrl, leadId, SAMPLE_PAGE_LINK_SECONDS);
      const mailUrl = sampleDownloadUrl(siteUrl, leadId, SAMPLE_EMAILED_LINK_SECONDS);
      if (pageUrl) sampleUrl = new URL(pageUrl).pathname + new URL(pageUrl).search;
      if (mailUrl && email) {
        try {
          await sendSampleChartEmail({ to: email, firstName: body.firstName.trim(), url: mailUrl });
        } catch (error: unknown) {
          console.error('[Sample Email]', error instanceof Error ? error.message : 'unknown');
        }
      }
    }

    // 6. Return curated response (raw formulas stay server-side)
    const strategy = strategyFor(humanDesignResults.type, humanDesignResults.strategy);
    // The website's results page, ready to draw. The app reads the values below and draws its own pages.
    const summary = body.wantSession === true ? null : buildResultSummary({
      humanDesign: humanDesignResults,
      strategy,
      numerology: numerologyResults,
      lifePathDisplay: computeLifePath(body.birthDate).display,
      astrology: astrologyResults,
      birthTimeKnown: !!body.birthTime?.trim(),
    });
    return NextResponse.json({
      success: true,
      leadId,
      optInCode,
      ...(sampleUrl ? { sampleUrl } : {}),
      ...(sessionToken ? { sessionToken } : {}),
      ...(summary ? { summary, emailToken } : {}),
      data: {
        astrology: {
          tropicalSun:       astrologyResults.tropical.sun,
          tropicalMoon:      astrologyResults.tropical.moon,
          tropicalAscendant: astrologyResults.tropical.houses.ascendant,
          tropicalMC:        astrologyResults.tropical.houses.mc,
          siderealSun:       astrologyResults.sidereal.sun,
          siderealAscendant: astrologyResults.sidereal.houses.ascendant,
          houseSystem:       'Whole Sign',
        },
        numerology: {
          lifePath:      numerologyResults.lifePath,
          destiny:       numerologyResults.destiny,
          personality:   numerologyResults.personality,
          soulUrge:      numerologyResults.soulUrge,
          hiddenPassion: numerologyResults.hiddenPassion,
          karmicLessons: numerologyResults.karmicLessons,
        },
        humanDesign: {
          type:      humanDesignResults.type,
          authority: humanDesignResults.authority,
          profile:   humanDesignResults.profile,
          strategy,
        },
      },
    }, { status: 200 });

  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown server error';

    // A birth place that could not be resolved is the person's problem to fix or ours, not a
    // calculation that failed. Either way it must never become a chart: the whole point of these
    // two is that no coordinates are invented when the real ones are unknown.
    if (message === PLACE_NOT_FOUND) {
      return NextResponse.json({
        success: false,
        error: 'We could not find that birth place. Please check the city and country and try again.',
      }, { status: 400 });
    }
    if (message === PLACE_LOOKUP_UNAVAILABLE) {
      return NextResponse.json({
        success: false,
        error: 'We could not look up birth places just now. Please try again in a few minutes.',
      }, { status: 503 });
    }

    console.error('[T3D Calculation Error]', error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function OPTIONS(): Promise<NextResponse> {
  return new NextResponse(null, {
    status: 204,
    headers: { 'Allow': 'POST, OPTIONS' },
  });
}
