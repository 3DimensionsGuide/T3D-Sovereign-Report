/**
 * POST /api/lead-email   { token, email, wantPages? }
 * The website shows the results first and asks for an address afterwards: for the free chart pages (wantPages)
 * or before paying for a report. The token came with the calculation (src/server/webTokens.ts).
 *
 * wantPages emails a 6-digit code, and only the right code joins the list and brings the pages. Someone already on
 * the list gets the pages straight away: the token proves this browser just entered that person's birth details,
 * so the pages show nothing it has not been shown.
 *
 * Every failure of the token answers the same, so nothing can be learned about a chart by trying.
 */
import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/server/db';
import { leads } from '@/server/db/schema';
import { attachEmail } from '@/server/attachEmail';
import { issueOptInCode } from '@/server/optInCode';
import { limitRequest, noteAccessFailure } from '@/server/rateLimit';
import { sampleDownloadUrl, SAMPLE_EMAILED_LINK_SECONDS, SAMPLE_PAGE_LINK_SECONDS } from '@/server/sampleLinks';
import { checkWebEmailToken, makeWebEmailToken } from '@/server/webTokens';
import { sendSampleChartEmail } from '@/lib/email/sendSampleChartEmail';
import { cleanEmail } from '@/lib/emailAddress';

const answer = (status: number, body: Record<string, unknown>) =>
  NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

const EXPIRED = { success: false, error: 'Your results have expired. Please run the calculator again.' };

export async function POST(request: Request): Promise<NextResponse> {
  const limited = await limitRequest(request, 'optIn');
  if (limited) return limited;

  let body: { token?: unknown; email?: unknown; wantPages?: unknown };
  try { body = await request.json(); } catch { return answer(400, { success: false, error: 'Invalid request.' }); }

  const check = checkWebEmailToken(body?.token);
  if (!check.ok) {
    if (check.reason === 'unconfigured') return answer(503, { success: false, error: 'We cannot save your email right now. Please try again later.' });
    if (check.reason !== 'expired') await noteAccessFailure(request);
    return answer(401, EXPIRED);
  }
  const email = cleanEmail(body.email);
  if (!email) return answer(400, { success: false, error: 'Please enter a valid email address.' });

  try {
    const [found] = await db.select().from(leads).where(eq(leads.id, check.leadId));
    if (!found || found.sessionEpoch !== check.epoch) return answer(401, EXPIRED);
    const lead = await attachEmail(found, email);
    const saved = { success: true, leadId: lead.id, email, emailToken: makeWebEmailToken(lead.id, lead.sessionEpoch) };
    if (body.wantPages !== true) return answer(200, { ...saved, optInCode: 'not-requested' });

    const issued = await issueOptInCode(lead.id, email);
    if (issued !== 'already-opted-in') {
      // The code from a moment ago still works, so asking again too soon is not a failure.
      return answer(200, { ...saved, optInCode: issued === 'sent' || issued === 'too-soon' ? 'sent' : 'failed' });
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
    const pageUrl = sampleDownloadUrl(siteUrl, lead.id, SAMPLE_PAGE_LINK_SECONDS);
    const mailUrl = sampleDownloadUrl(siteUrl, lead.id, SAMPLE_EMAILED_LINK_SECONDS);
    if (mailUrl) {
      try { await sendSampleChartEmail({ to: email, firstName: lead.firstName, url: mailUrl }); } catch (error: unknown) {
        console.error('[Sample Email]', error instanceof Error ? error.message : 'unknown');
      }
    }
    return answer(200, { ...saved, optInCode: 'already-opted-in', ...(pageUrl ? { sampleUrl: new URL(pageUrl).pathname + new URL(pageUrl).search } : {}) });
  } catch (error: unknown) {
    console.error('[Lead Email]', error instanceof Error ? error.message : 'unknown');
    return answer(500, { success: false, error: 'We could not save your email just now. Please try again.' });
  }
}
