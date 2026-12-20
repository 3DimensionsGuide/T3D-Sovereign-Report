/**
 * POST /api/email-optin/confirm   { leadId, email, code }
 * Checks the emailed code. Only a correct code records the marketing opt-in.
 * A correct code also unlocks the free sample chart pages: a download link comes back for the page, and
 * a longer-lived one is emailed. An address that was already opted in gets no link, because nothing
 * was proved this time.
 */

import { NextResponse } from 'next/server';
import { limitRequest, noteAccessFailure } from '@/server/rateLimit';
import { confirmOptInCode } from '@/server/optInCode';
import { sampleDownloadUrl, SAMPLE_EMAILED_LINK_SECONDS, SAMPLE_PAGE_LINK_SECONDS } from '@/server/sampleLinks';
import { sendSampleChartEmail } from '@/lib/email/sendSampleChartEmail';
import { db } from '@/server/db';
import { leads } from '@/server/db/schema';
import { eq } from 'drizzle-orm';

const MESSAGES: Record<string, string> = {
  wrong: 'That code is not right. Please check it and try again.',
  expired: 'That code has expired. Please ask for a new one.',
  locked: 'Too many wrong tries. Please ask for a new code.',
  none: 'There is no code waiting. Please ask for a new one.',
  unconfigured: 'Confirmation is not available right now. Please try again later.',
};

export async function POST(request: Request): Promise<NextResponse> {
  const limited = await limitRequest(request, 'optIn');
  if (limited) return limited;

  let body: { leadId?: unknown; email?: unknown; code?: unknown };
  try { body = await request.json(); } catch {
    return NextResponse.json({ success: false, error: 'Invalid request.' }, { status: 400 });
  }
  if (!Number.isInteger(body.leadId) || typeof body.email !== 'string' || typeof body.code !== 'string') {
    return NextResponse.json({ success: false, error: 'Invalid request.' }, { status: 400 });
  }

  const result = await confirmOptInCode(body.leadId as number, body.email, body.code);
  if (result === 'already-opted-in') return NextResponse.json({ success: true });
  if (result === 'ok') {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
    const pageUrl = sampleDownloadUrl(siteUrl, body.leadId as number, SAMPLE_PAGE_LINK_SECONDS);
    const mailUrl = sampleDownloadUrl(siteUrl, body.leadId as number, SAMPLE_EMAILED_LINK_SECONDS);
    if (mailUrl) {
      // A failed email must not undo a confirmation the person got right; the page link still works.
      try {
        const [lead] = await db.select().from(leads).where(eq(leads.id, body.leadId as number));
        if (lead?.email) await sendSampleChartEmail({ to: lead.email, firstName: lead.firstName ?? '', url: mailUrl });
      } catch (error: unknown) {
        console.error('[Sample Email]', error instanceof Error ? error.message : 'unknown');
      }
    }
    return NextResponse.json({
      success: true,
      downloadUrl: pageUrl ? new URL(pageUrl).pathname + new URL(pageUrl).search : null,
    });
  }
  if (result === 'not-found') {
    await noteAccessFailure(request);
    return NextResponse.json({ success: false, error: 'Invalid request.' }, { status: 400 });
  }
  return NextResponse.json({ success: false, error: MESSAGES[result] ?? 'Please try again.' }, { status: 400 });
}
