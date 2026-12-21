/**
 * The Sovereign Report — ProductGenerator implementation.
 *
 * T3D's hero product: the complete framework, bound as one continuous PDF (it used to ship as a zip of the Base and
 * Advanced Reports). The same page components as the two standalone reports, in this order:
 *
 *   Book One   — the Base Report's cover, then What's Inside (a linked contents page), then the rest of Book One
 *                (arrival, coordinates, Vehicle, Road, Stoplight, Sovereign OS)
 *   Bridge     — "Book Two · Beneath"
 *   Book Two   — every Advanced Report page (the Vehicle, Road and Stoplight deepened, and the Integration)
 *   Back matter — the Navigation Card, Leave, Keep and Data Notes
 *   Close      — the Closing Letter, opening with a paragraph that acknowledges both books
 *
 * Inside the bound edition the running footer reads "T3D Sovereign Report", the cover reads "The T3D Sovereign
 * Report" and the Advanced pages' top labels read "Book Two". Page numbers run continuously because it is one
 * Document. Decisions are recorded in the project doc claude/sovereign-report-merge-scope.md.
 */

import React from 'react';
import { Document, renderToBuffer } from '@react-pdf/renderer';
import type { Lead } from '@/server/db/schema';
import type { ProductGenerator, GeneratedDeliverable } from '@/lib/products/types';

import { buildBaseReportData } from '@/lib/report/sovereignReportGenerator';
import { buildAdvancedPages } from '@/lib/report/advancedSovereignReportGenerator';
import { basePageGroups } from '@/lib/report/SovereignReport';
import BookTwoBridge from '@/lib/report/sovereign/BookTwoBridge';
import ContentsPage from '@/lib/report/sovereign/ContentsPage';
import { renderInEdition } from '@/lib/report/shared/edition';
import type { ReportData } from '@/lib/report/tokens';

/**
 * The bound Sovereign Report as one react-pdf Document. Render it with `renderInEdition('sovereign', …)` so its
 * pages print the bound edition's wording.
 */
export function sovereignDocument(baseData: ReportData, bookTwo: React.ReactElement[]): React.ReactElement {
  const { body, backMatter, closingLetter } = basePageGroups(baseData);
  return React.createElement(
    Document,
    {
      title: `T3D Sovereign Report — ${baseData.firstName} ${baseData.lastName}`,
      author: 'T3D Studio',
      subject: 'The Sovereign Report — Human Design, Numerology & Astrology',
      keywords: 'Human Design, Numerology, Astrology, T3D, Sovereign Report',
      creator: '3dimensions.guide',
      producer: '@react-pdf/renderer',
    },
    body[0],
    React.createElement(ContentsPage, { key: 'contents' }),
    ...body.slice(1),
    React.createElement(BookTwoBridge, { key: 'bridge' }),
    ...bookTwo,
    ...backMatter,
    closingLetter,
  );
}

async function generate(lead: Lead): Promise<GeneratedDeliverable> {
  // Independent of each other (each writes its own synthesis paragraphs) — run concurrently.
  const [baseData, advanced] = await Promise.all([
    buildBaseReportData(lead),
    buildAdvancedPages(lead),
  ]);

  const pdfBuffer = await renderInEdition('sovereign', () =>
    renderToBuffer(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      sovereignDocument(baseData as ReportData, advanced.pages) as any,
    ),
  );

  const safeName = `${lead.firstName ?? ''}-${lead.lastName ?? ''}`
    .replace(/[^a-zA-Z0-9-]/g, '-')
    .replace(/-+/g, '-');

  return {
    buffer:      Buffer.from(pdfBuffer),
    filename:    `T3D-Sovereign-Report-${safeName}.pdf`,
    contentType: 'application/pdf',
  };
}

export const completeSovereignReportGenerator: ProductGenerator = { generate };
