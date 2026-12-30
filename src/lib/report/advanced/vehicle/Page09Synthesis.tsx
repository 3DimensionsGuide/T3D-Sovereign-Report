/**
 * Advanced Sovereign Report — Vehicle Section — Your Vehicle, Synthesized
 *
 * Closing page of the Vehicle section (after Definition, Bridges, Circuitry,
 * Incarnation Cross, Godhead, Light & Shadow, and Variables). Unlike every
 * other page in this section, the paragraph here is NOT templated content —
 * it's generated per reader by vehicleSynthesisEngine.ts (schema/
 * vehicleSynthesisEngine.ts), which calls the Claude API to find the one
 * throughline connecting all eight pages' findings, validated against the
 * same language guide-rails as the rest of the report.
 *
 * The synthesis text and its source ('api' | 'fallback') must be generated
 * server-side BEFORE this component renders (same pattern as the basic
 * report's PageSynthesis.tsx / sovereignReportGenerator.ts) — this component
 * only displays the result, it never calls the API itself.
 */

import React from 'react';
import { Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import { BOX, TechnicalLines } from '../../shared/PageComponents';
import { C, F, PAGE } from '../../tokens';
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

  synthesisContainer: {
    padding: 20,
    ...BOX,
    marginBottom: 16,
  },
  synthesisText: {
    fontFamily: F.sans, fontSize: 11, fontWeight: 300, color: C.base, lineHeight: 1.52,
  },

  sourceNote: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 24 },
  sourceText: {
    flex: 1, fontFamily: F.sans, fontSize: 9.5, fontWeight: 300,
    color: C.inkSoft, lineHeight: 1.5, fontStyle: 'italic',
  },

  configRef: {
    paddingTop: 14, borderTopWidth: 0.5, borderTopColor: C.hair,
    flexDirection: 'row', gap: 20,
  },
  configItem: { gap: 3 },
  configKey: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.inkSoft,
  },
  configVal: { fontFamily: F.sans, fontSize: 11, fontWeight: 400, color: C.base },

  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: PAGE.marginH, paddingBottom: 38,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  footerText: { fontFamily: F.sans, fontSize: 8, letterSpacing: 1.2, color: C.inkSoft, textTransform: 'uppercase' },
  pageNum: { fontFamily: F.sans, fontSize: 8, color: C.inkSoft },
});

interface Props {
  data: Pick<ReportData, 'hdType' | 'hdAuthority' | 'hdProfile' | 'hdIncarnationCross'> & {
    vehicleSynthesis: string;
    vehicleSynthesisSource?: 'api' | 'fallback';
  };
}

export default function Page09Synthesis({ data }: Props) {
  const isApiGenerated = data.vehicleSynthesisSource !== 'fallback';

  return (
    <Page size="LETTER" style={S.page}>
      <TechnicalLines />

      <View style={S.amberLine} />
      <View style={S.content}>
        <View fixed>
          <Text style={S.sectionTag}><EditionText standalone="Advanced Report · The Vehicle" sovereign="Book Two · The Vehicle" /></Text>
          <Text style={S.heading}>Your Vehicle, Synthesized</Text>
        </View>
        <Text style={S.subheading}>
          Everything in this section, read as one pattern: how your design works when you let it.
        </Text>
        <View style={S.headingRule} />

        <View style={S.synthesisContainer}>
          <Text style={S.synthesisText}>{data.vehicleSynthesis}</Text>
        </View>

        {/* Shown only when AI wrote the page. The standard wording needs no note. */}
        {isApiGenerated && (
          <View style={S.sourceNote}>
            <Text style={S.sourceText}>
              This synthesis was generated for this specific configuration. It will differ for every reader.
            </Text>
          </View>
        )}

        <View style={S.configRef} wrap={false}>
          <View style={S.configItem}>
            <Text style={S.configKey}>Type · Authority</Text>
            <Text style={S.configVal}>{data.hdType} · {data.hdAuthority}</Text>
          </View>
          <View style={S.configItem}>
            <Text style={S.configKey}>Profile</Text>
            <Text style={S.configVal}>{data.hdProfile}</Text>
          </View>
          <View style={S.configItem}>
            <Text style={S.configKey}>Incarnation Cross</Text>
            <Text style={S.configVal}>{data.hdIncarnationCross}</Text>
          </View>
        </View>
      </View>

      <View style={S.footer} fixed>
        <Text style={S.footerText}><EditionText standalone="T3D Advanced Report" sovereign={SOVEREIGN_FOOTER} /></Text>
        <Text style={S.pageNum} render={({ pageNumber }) => pageNumber} />
      </View>
    </Page>
  );
}
