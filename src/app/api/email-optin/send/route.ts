/**
 * POST /api/email-optin/send   { leadId, email, wantPages? }
 * Emails a fresh 6-digit code. Used by the "send a new code" button, and by the results page's
 * "Email my chart pages" (wantPages), where someone already on the list gets the pages by email instead:
 * to the address on file only, and never as a link in this answer, because nothing was proved here.
 */

import { NextResponse } from 'next/server';
import { limitRequest, noteAccessFailure } from '@/server/rateLimit';
import { issueOptInCode } from '@/server/optInCode';
import { sampleDownloadUrl, SAMPLE_EMAILED_LINK_SECONDS } from '@/server/sampleLinks';
import { sendSampleChartEmail } from '@/lib/email/sendSampleChartEmail';
import { db } from '@/server/db';
import { leads } from '@/server/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(request: Request): Promise<NextResponse> {
  const limited = await limitRequest(request, 'optIn');
  if (limited) return limited;

  let body: { leadId?: unknown; email?: unknown; wantPages?: unknown };
  try { body = await request.json(); } catch {
    return NextResponse.json({ success: false, error: 'Invalid request.' }, { status: 400 });
  }
  if (!Number.isInteger(body.leadId) || typeof body.email !== 'string') {
    return NextResponse.json({ success: false, error: 'Invalid request.' }, { status: 400 });
  }

  const result = await issueOptInCode(body.leadId as number, body.email);
  if (result === 'not-found') {
    await noteAccessFailure(request);
    return NextResponse.json({ success: false, error: 'Invalid request.' }, { status: 400 });
  }
  if (result === 'too-soon') {
    return NextResponse.json({ success: false, error: 'Please wait a minute before asking for another code.' }, { status: 429 });
  }
  if (result === 'failed') {
    return NextResponse.json({ success: false, error: 'We could not send the email. Please try again shortly.' }, { status: 502 });
  }
  if (result === 'already-opted-in' && body.wantPages === true) {
    try {
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
      const url = sampleDownloadUrl(siteUrl, body.leadId as number, SAMPLE_EMAILED_LINK_SECONDS);
      const [lead] = await db.select().from(leads).where(eq(leads.id, body.leadId as number));
      if (!url || !lead?.email) throw new Error('no link or address');
      await sendSampleChartEmail({ to: lead.email, firstName: lead.firstName ?? '', url });
    } catch (error: unknown) {
      console.error('[Sample Email]', error instanceof Error ? error.message : 'unknown');
      return NextResponse.json({ success: false, error: 'We could not send the email. Please try again shortly.' }, { status: 502 });
    }
  }
  return NextResponse.json({ success: true, status: result });
}
