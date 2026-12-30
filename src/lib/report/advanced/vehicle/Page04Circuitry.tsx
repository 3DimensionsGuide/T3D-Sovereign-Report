/**
 * Advanced Sovereign Report — Vehicle Section — Your Circuitry
 *
 * Third "architecture" page (after Definition and Bridges). Where Definition
 * showed HOW your Centers connect, Circuitry shows WHAT KIND of energy runs
 * through those connections — tallying the reader's active channels against
 * the 36-channel Individual / Collective / Tribal / Integration table
 * (section3/gate-content.ts) via calculateCircuitBalance() in tokens.ts.
 *
 * Layout intent: a single proportional bar across all four groups (matching
 * the T3D house-style of using the data's own shape as the diagram, as on
 * Page02Definition) plus one meaning passage for whichever group actually
 * dominates. Deliberately scoped to one page — no bridge-style detail table
 * is needed here, so there's no overflow risk to design around.
 */

import React from 'react';
import { Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import { BOX, TechnicalLines } from '../../shared/PageComponents';
import { C, F, PAGE, calculateCircuitBalance } from '../../tokens';
import { CIRCUIT_GROUP_MEANING, type CircuitGroup } from '../../section3/gate-content';
import type { ReportData } from '../../tokens';
import { EditionText, SOVEREIGN_FOOTER } from '../../shared/edition';

const S = StyleSheet.create({
  page: { paddingTop: 40, paddingLeft: 0, paddingRight: 0, paddingBottom: PAGE.marginV, backgroundColor: '#F5F5F3', fontFamily: F.sans }, // QA fix: explicit edges, no padding shorthand (see Page05Transits.tsx)
  amberLine: { position: 'absolute', top: 18.75, left: PAGE.marginH, width: 44, height: 2.5, backgroundColor: C.amber },
  content: { flex: 1, paddingHorizontal: PAGE.marginH, paddingTop: 0 },

  sectionTag: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.inkSoft, marginBottom: 7,
  },
  heading: {
    fontFamily: F.display, fontSize: 24, fontWeight: 400, color: C.base, lineHeight: 1.15, marginBottom: 9,
  },
  subheading: {
    fontFamily: F.sans, fontSize: 11, fontWeight: 300, color: C.inkSoft,
    lineHeight: 1.5, marginBottom: 14, maxWidth: 460,
  },
  headingRule: { width: PAGE.contentWidth, height: 0.5, backgroundColor: C.base, opacity: 0.1, marginBottom: 20 },

  // Dominant badge block (matches Page02Definition's typeBlock)
  typeBlock: { flexDirection: 'row', alignItems: 'baseline', gap: 10, marginBottom: 6 },
  typeLabel: { fontFamily: F.sans, fontSize: 11, color: C.inkSoft },
  typeName: {
    fontFamily: F.display, fontSize: 24, fontWeight: 700, color: C.amberInk, lineHeight: 1.1,
  },
  countNote: {
    fontFamily: F.sans, fontSize: 11, fontWeight: 300, color: C.base, marginBottom: 22,
  },

  // Proportion bar: one row, one segment per group present, widths proportional to count
  barWrap: { marginBottom: 24 },
  bar: {
    flexDirection: 'row', width: PAGE.contentWidth, height: 26,
    borderRadius: 3, overflow: 'hidden',
  },
  barSegment: {
    justifyContent: 'center', alignItems: 'center',
    borderRightWidth: 1, borderRightColor: '#F5F5F3', borderRightStyle: 'solid',
  },
  barSegmentText: { fontFamily: F.sans, fontSize: 9.5, fontWeight: 700, },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 10 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 6, height: 6, borderRadius: 3 },
  legendText: { fontFamily: F.sans, fontSize: 9.5, fontWeight: 400, color: C.base, },

  // Meaning block (matches Page02Definition)
  meaningBlock: {
    padding: 18, ...BOX,
  },
  meaningText: {
    fontFamily: F.sans, fontSize: 11, fontWeight: 300, color: C.base, lineHeight: 1.55, },

  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: PAGE.marginH, paddingBottom: 38,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  footerText: { fontFamily: F.sans, fontSize: 8, letterSpacing: 1.2, color: C.inkSoft, textTransform: 'uppercase' },
  pageNum: { fontFamily: F.sans, fontSize: 8, color: C.inkSoft },
});

interface Props {
  data: Pick<ReportData, 'hdChannels'>;
}

// Fixed left-to-right group order for the bar and legend, regardless of counts.
const GROUP_ORDER: (CircuitGroup | 'Integration')[] = ['Individual', 'Collective', 'Tribal', 'Integration'];

const GROUP_COLOR: Record<CircuitGroup | 'Integration', string> = {
  Individual: C.amber,
  Collective: C.emeraldInk,
  Tribal: C.crimsonInk,
  Integration: C.inkSoft,
};

export default function Page04Circuitry({ data }: Props) {
  const result = calculateCircuitBalance(data.hdChannels);
  const meaning = CIRCUIT_GROUP_MEANING[result.dominant]
    ?? CIRCUIT_GROUP_MEANING.None;

  const total =
    result.counts.Individual + result.counts.Collective +
    result.counts.Tribal + result.counts.Integration;

  const dominantLabel =
    result.dominant === 'None' ? 'No Active Circuitry'
      : result.dominant === 'Even' ? 'Even Spread'
      : result.dominant;

  return (
    <Page size="LETTER" style={S.page}>
      <TechnicalLines />

      <View style={S.amberLine} />
      <View style={S.content}>
        <View fixed>
          <Text style={S.sectionTag}><EditionText standalone="Advanced Report · The Vehicle" sovereign="Book Two · The Vehicle" /></Text>
          <Text style={S.heading}>Your Circuitry</Text>
        </View>
        <Text style={S.subheading}>
          Definition showed how your Centers connect. Circuitry shows what kind of energy moves
          through those connections — whether your design is built to mutate (Individual), share
          (Collective), support (Tribal), or simply survive in the immediate now (Integration).
        </Text>
        <View style={S.headingRule} />

        <View style={S.typeBlock}>
          <Text style={S.typeLabel}>Your Dominant Circuitry</Text>
          <Text style={S.typeName}>{dominantLabel}</Text>
        </View>
        <Text style={S.countNote}>
          {total === 0
            ? 'No active channels run any of the three Circuit Groups.'
            : `${total} active ${total === 1 ? 'channel' : 'channels'} across your design, classified below by circuit.`}
        </Text>

        {total > 0 && (
          <View style={S.barWrap}>
            <View style={S.bar}>
              {GROUP_ORDER.filter(g => result.counts[g] > 0).map(g => (
                <View
                  key={g}
                  style={[
                    S.barSegment,
                    { flexGrow: result.counts[g], backgroundColor: GROUP_COLOR[g] },
                  ]}
                >
                  <Text style={[S.barSegmentText, { color: g === 'Individual' ? C.base : '#FFFFFF' }]}>
                    {result.counts[g]}
                  </Text>
                </View>
              ))}
            </View>
            <View style={S.legend}>
              {GROUP_ORDER.map(g => (
                <View key={g} style={S.legendItem}>
                  <View style={[S.legendDot, { backgroundColor: GROUP_COLOR[g] }]} />
                  <Text style={S.legendText}>{g} · {result.counts[g]}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={S.meaningBlock}>
          <Text style={S.meaningText}>{meaning.passage}</Text>
        </View>
      </View>

      <View style={S.footer} fixed>
        <Text style={S.footerText}><EditionText standalone="T3D Advanced Report" sovereign={SOVEREIGN_FOOTER} /></Text>
        <Text style={S.pageNum} render={({ pageNumber }) => pageNumber} />
      </View>
    </Page>
  );
}
