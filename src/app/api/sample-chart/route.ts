/**
 * GET /api/sample-chart?t=<token>
 * The free sample chart pages as a PDF. The token is a signed, expiring link made when someone
 * confirms their email (see sampleLinks.ts); without a good one there is nothing to download.
 */

import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/server/db';
import { leads } from '@/server/db/schema';
import { limitRequest, noteAccessFailure } from '@/server/rateLimit';
import { checkSampleToken } from '@/server/sampleLinks';
import { buildSampleChartPdf } from '@/lib/sample/sampleChartPdf';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const gone = (message: string, status: number) =>
  new NextResponse(message, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });

export async function GET(request: Request): Promise<NextResponse> {
  const limited = await limitRequest(request, 'sample');
  if (limited) return limited;

  const check = checkSampleToken(new URL(request.url).searchParams.get('t'));
  if (!check.ok) {
    if (check.reason === 'expired') return gone('This link has expired. Open your chart again at 3dimensions.guide to get a new one.', 410);
    if (check.reason === 'unconfigured') return gone('Downloads are not available right now. Please try again later.', 503);
    await noteAccessFailure(request);
    return gone('This link is not valid.', 404);
  }

  try {
    const [lead] = await db.select().from(leads).where(eq(leads.id, check.leadId));
    // A deleted lead means the person asked for their data to go, so the link stops working with it.
    if (!lead) return gone('This link is not valid.', 404);

    const pdf = await buildSampleChartPdf(lead);
    return new NextResponse(new Uint8Array(pdf), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="T3D-free-chart-pages.pdf"',
        'Content-Length': String(pdf.length),
        'Cache-Control': 'no-store',
      },
    });
  } catch (error: unknown) {
    console.error('[Sample Chart]', error instanceof Error ? error.message : 'unknown');
    return gone('We could not prepare your chart pages. Please try again.', 500);
  }
}
