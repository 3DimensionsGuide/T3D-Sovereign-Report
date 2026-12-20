/**
 * Builds the free sample PDF for a lead: the person's own Bodygraph, Pinnacles and birth-chart
 * wheel, with no written readings. Reads the chart already stored on the lead; nothing is
 * recalculated and nothing is written.
 */

import React from 'react';
import { renderToBuffer } from '@react-pdf/renderer';
import type { Lead } from '@/server/db/schema';
import { registerFonts } from '@/lib/report/fonts';
import { buildReportData } from '@/lib/report/schema/buildReportData';
import { SampleChartPages } from '@/lib/sample/SampleChartPages';
import { ascendantFromChart, buildWheelModel } from '@/lib/sample/natalWheel';

registerFonts();

export async function buildSampleChartPdf(lead: Lead): Promise<Buffer> {
  const data = buildReportData(lead as Parameters<typeof buildReportData>[0]);

  const results = lead.results && typeof lead.results === 'object' ? (lead.results as Record<string, unknown>) : {};
  const astrology = results['astrology'] && typeof results['astrology'] === 'object'
    ? (results['astrology'] as Record<string, unknown>) : {};
  const tropical = astrology['tropical'];

  // An Ascendant only counts when the birth time is exact; otherwise no Ascendant and no houses.
  const exact = data.dataQuality?.birthTimeStatus === 'exact';
  const wheel = buildWheelModel(tropical, exact ? ascendantFromChart(tropical) : null);

  return renderToBuffer(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    React.createElement(SampleChartPages, { data, wheel }) as any,
  );
}
