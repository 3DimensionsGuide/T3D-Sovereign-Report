/**
 * Advanced Sovereign Report — Road Section — Divider
 *
 * You already know your Life Path (base report). This section is about the
 * layers underneath it: the name-encoded numbers (Hidden Passion, Karmic
 * Lessons) and the timing terrain (Pinnacles, Challenges) that shape how
 * that Life Path actually gets walked, decade by decade. Same divider
 * grammar as the Vehicle section's Page01Divider — dark, signal line in
 * the section's own color, one question, no dense copy.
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

  emeraldLine: { position: 'absolute', top: 18.75, left: PAGE.marginH, width: 44, height: 2.5, backgroundColor: C.emerald },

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
    color: LENS_ON_DARK.road,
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
    color: LENS_ON_DARK.road,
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
  data: Pick<ReportData, 'lifePath' | 'lifePathDisplay' | 'destiny'>;
}

export default function Page01RoadDivider({ data }: Props) {
  return (
    <Page size="LETTER" style={S.page} id={SECTION.roadDeep.id} bookmark={SECTION.roadDeep.bookmark}>
      <TechnicalLines variant="dark" glow={LENS_GLOW.road} />
      {/* The section's mark drawn large in fine line, as on the Base report's openers. */}
      <View style={{ position: 'absolute', top: 92, left: 0, right: 0, alignItems: 'center' }}>
        <LensMark lens="road" size={210} />
      </View>

      <View style={S.emeraldLine} />

      <View style={S.content}>
        <Text style={S.sectionNum}>Section II · The Road, Deepened</Text>
        <Text style={S.sectionTitle}>Beneath the</Text>
        <Text style={S.sectionSubtitle}>Terrain</Text>
        <View style={S.rule} />
        <Text style={S.question}>
          &ldquo;You already know your Life Path.{'\n'}Now: what does your name already encode — and{'\n'}when does the ground actually shift beneath you?&rdquo;
        </Text>
        <View style={{ marginTop: 36 }}>
          <Text style={{ fontFamily: F.sans, fontSize: 7.5, fontWeight: 500, letterSpacing: 2.4, textTransform: 'uppercase', color: LENS_ON_DARK.road, opacity: 0.85, marginBottom: 6 }}>Your Road</Text>
          <Text style={{ fontFamily: F.display, fontSize: 16, color: C.parchment, lineHeight: 1.35 }}>{`Life Path ${data.lifePathDisplay || data.lifePath}${data.destiny ? ` · Destiny ${data.destiny}` : ''}`}</Text>
        </View>
      </View>

      <View style={S.bottom} fixed>
        <Text style={S.typeLabel}><EditionText standalone="T3D Advanced Sovereign Report" sovereign={SOVEREIGN_FOOTER} /></Text>
        <Text style={S.pageNum} render={({ pageNumber }) => pageNumber} />
      </View>
    </Page>
  );
}
