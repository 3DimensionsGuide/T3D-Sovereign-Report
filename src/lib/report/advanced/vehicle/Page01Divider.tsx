/**
 * Advanced Sovereign Report — Vehicle Section — Divider
 *
 * You already know what you are (base report). This section is about why
 * you're built that way, and how to actually run the machine day to day.
 * Same divider grammar as the base report's Page10VehicleDivider — dark,
 * amber signal line, one question, no dense copy — but reframed as a
 * continuation/deepening, not a restart.
 */

import React from 'react';
import { Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import { LENS_GLOW, LENS_ON_DARK, LensMark, TechnicalLines, TriadSeal } from '../../shared/PageComponents';
import { C, F, PAGE } from '../../tokens';
import type { ReportData } from '../../tokens';
import { EditionText, SOVEREIGN_FOOTER } from '../../shared/edition';
import { SECTION } from '../../shared/sections';

const S = StyleSheet.create({
  page: {
    backgroundColor: C.base,
    padding: 0,
    fontFamily: F.sans,
  },

  amberLine: { position: 'absolute', top: 18.75, left: PAGE.marginH, width: 44, height: 2.5, backgroundColor: C.amber },

  content: {
    flex: 1,
    paddingHorizontal: PAGE.marginH,
    justifyContent: 'flex-end', paddingBottom: 118,
    gap: 0,
  },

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

  rule: {
    width: 280,
    height: 0.5,
    backgroundColor: C.parchment,
    opacity: 0.15,
    marginBottom: 48,
  },

  question: {
    fontFamily: F.display,
    fontSize: 18,
    fontWeight: 400,
    fontStyle: 'italic',
    color: C.parchment,
    lineHeight: 1.5,
    maxWidth: 400,
    opacity: 0.85,
  },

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

  bottom: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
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
  data: Pick<ReportData, 'hdType' | 'hdProfile'>;
}

export default function Page01VehicleDivider({ data }: Props) {
  return (
    <Page size="LETTER" style={S.page} id={SECTION.vehicleDeep.id} bookmark={SECTION.vehicleDeep.bookmark}>
      <TechnicalLines variant="dark" glow={LENS_GLOW.vehicle} />
      {/* The section's mark drawn large in fine line, as on the Base report's openers. */}
      <View style={{ position: 'absolute', top: 92, left: 0, right: 0, alignItems: 'center' }}>
        <LensMark lens="vehicle" size={210} />
      </View>

      <View style={S.amberLine} />

      <View style={S.content}>
        <Text style={S.sectionNum}>Section I · The Vehicle, Deepened</Text>
        <Text style={S.sectionTitle}>Beneath the</Text>
        <Text style={S.sectionSubtitle}>Surface</Text>
        <View style={S.rule} />
        <Text style={S.question}>
          &ldquo;You already know what you are.{'\n'}Now: why are you wired this way — and{'\n'}how do you actually run the machine?&rdquo;
        </Text>
        <View style={{ marginTop: 36 }}>
          <Text style={{ fontFamily: F.sans, fontSize: 7.5, fontWeight: 500, letterSpacing: 2.4, textTransform: 'uppercase', color: LENS_ON_DARK.vehicle, opacity: 0.85, marginBottom: 6 }}>Your Vehicle</Text>
          <Text style={{ fontFamily: F.display, fontSize: 16, color: C.parchment, lineHeight: 1.35 }}>{data.hdProfile ? `${data.hdType} · ${data.hdProfile} Profile` : data.hdType}</Text>
        </View>
      </View>

      <View style={S.bottom} fixed>
        <Text style={S.typeLabel}><EditionText standalone="T3D Advanced Sovereign Report" sovereign={SOVEREIGN_FOOTER} /></Text>
        <Text style={S.pageNum} render={({ pageNumber }) => pageNumber} />
      </View>
    </Page>
  );
}
