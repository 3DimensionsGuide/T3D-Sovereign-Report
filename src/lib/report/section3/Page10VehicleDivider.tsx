/**
 * Page 10 — The Vehicle: How You Move
 * Section divider page. Dark. Amber signal line. One question. No dense copy.
 */

import React from 'react';
import { Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import { LENS_GLOW, LENS_ON_DARK, LensMark, TechnicalLines } from '../shared/PageComponents';
import { C, F, PAGE } from '../tokens';
import type { ReportData } from '../tokens';
import { EditionText, SOVEREIGN_FOOTER } from '../shared/edition';
import { SECTION } from '../shared/sections';

const S = StyleSheet.create({
  page: {
    backgroundColor: C.base,
    padding: 0,
    fontFamily: F.sans,
  },

  // Full-width amber signal line at top
  amberLine: { position: 'absolute', top: 18.75, left: PAGE.marginH, width: 44, height: 2.5, backgroundColor: C.amber },

  content: {
    flex: 1,
    paddingHorizontal: PAGE.marginH,
    justifyContent: 'flex-end', paddingBottom: 118,
    gap: 0,
  },

  // Section number
  sectionNum: {
    fontFamily: F.sans,
    fontSize: 8.5,
    fontWeight: 500,
    letterSpacing: 3,
    color: LENS_ON_DARK.vehicle,
    textTransform: 'uppercase',
    marginBottom: 20,
    opacity: 0.7,
  },

  // Section title
  sectionTitle: {
    fontFamily: F.display,
    fontSize: 32,
    fontWeight: 700,
    color: C.parchment,
    lineHeight: 1.0,
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontFamily: F.display,
    fontSize: 28,
    fontWeight: 400,
    fontStyle: 'italic',
    color: LENS_ON_DARK.vehicle,
    lineHeight: 1.1,
    marginBottom: 48,
  },

  // Thin rule
  rule: {
    width: 280,
    height: 0.5,
    backgroundColor: C.parchment,
    opacity: 0.15,
    marginBottom: 48,
  },

  // The one question
  question: {
    fontFamily: F.display,
    fontSize: 18,
    fontWeight: 400,
    fontStyle: 'italic',
    color: C.parchment,
    lineHeight: 1.5,
    maxWidth: 380,
    opacity: 0.85,
  },

  // Pages range
  pagesNote: {
    fontFamily: F.sans,
    fontSize: 7,
    fontWeight: 400,
    letterSpacing: 1.8,
    color: C.parchmentFaint,
    textTransform: 'uppercase',
    marginTop: 36,
    opacity: 0.5,
  },

  // Bottom — reader's type
  bottom: { position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: PAGE.marginH,
    paddingBottom: 36,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  typeLabel: {
    fontFamily: F.sans,
    fontSize: 8.5,
    fontWeight: 500,
    letterSpacing: 2,
    color: C.parchmentFaint,
    textTransform: 'uppercase',
    opacity: 0.45,
  },
  pageNum: {
    fontFamily: F.sans,
    fontSize: 8.5,
    color: C.parchmentFaint,
    opacity: 0.45,
  },
});

interface Props {
  data: Pick<ReportData, 'hdType' | 'hdAuthority'>;
}

export default function Page10VehicleDivider({ data }: Props) {
  return (
    <Page size="LETTER" style={S.page} id={SECTION.vehicle.id} bookmark={SECTION.vehicle.bookmark}>
      <TechnicalLines variant="dark" glow={LENS_GLOW.vehicle} />
      {/* The lens's own shape, drawn large in fine line: the signature of the opener. */}
      <View style={{ position: 'absolute', top: 92, left: 0, right: 0, alignItems: 'center' }}>
        <LensMark lens="vehicle" size={210} />
      </View>


      {/* Amber signal line */}
      <View style={S.amberLine} />

      <View style={S.content}>
        <Text style={S.sectionNum}>Section III · Human Design</Text>
        <Text style={S.sectionTitle}>The</Text>
        <Text style={S.sectionSubtitle}>Vehicle</Text>
        <View style={S.rule} />
        <Text style={S.question}>
          “How is your energy{'\n'}designed to enter life?”
        </Text>
        <View style={{ marginTop: 36 }}>
          <Text style={{ fontFamily: F.sans, fontSize: 7.5, fontWeight: 500, letterSpacing: 2.4, textTransform: 'uppercase', color: LENS_ON_DARK.vehicle, opacity: 0.85, marginBottom: 6 }}>Your Vehicle</Text>
          <Text style={{ fontFamily: F.display, fontSize: 16, color: C.parchment, lineHeight: 1.35 }}>{data.hdType} · {data.hdAuthority} Authority</Text>
        </View>
      </View>

      <View style={S.bottom} fixed>
        <Text style={S.typeLabel}><EditionText standalone="T3D Base Report" sovereign={SOVEREIGN_FOOTER} /></Text>
        <Text style={S.pageNum} render={({ pageNumber }) => pageNumber} />
      </View>
    </Page>
  );
}
