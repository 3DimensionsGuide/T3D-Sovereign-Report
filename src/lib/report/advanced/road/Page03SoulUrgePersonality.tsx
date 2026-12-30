/**
 * Advanced Sovereign Report — Road Section — The Craving and the Mask
 *
 * Companion to Page02InnerDrivers.tsx: deepens the base report's
 * one-sentence Soul Urge and Personality treatment into full readings,
 * side by side — Soul Urge (the private craving, read from the vowels of
 * the full birth name) and Personality (the outer mask, read from the
 * consonants). Content from SOUL_URGE_CONTENT / PERSONALITY_CONTENT in
 * road-content.ts.
 *
 * Kept to one page for both numbers (unlike Destiny, which got its own
 * page) — each card is theme + a condensed single-line balance note,
 * rather than the full two-card over/under spread Destiny got, so both
 * fit comfortably side by side.
 */

import React from 'react';
import { Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import { BOX, TechnicalLines } from '../../shared/PageComponents';
import { C, F, PAGE } from '../../tokens';
import { SOUL_URGE_CONTENT, PERSONALITY_CONTENT } from './road-content';
import type { ReportData } from '../../tokens';
import { EditionText, SOVEREIGN_FOOTER } from '../../shared/edition';

const S = StyleSheet.create({
  page: { paddingTop: 40, paddingLeft: 0, paddingRight: 0, paddingBottom: PAGE.marginV, backgroundColor: '#F5F5F3', fontFamily: F.sans }, // QA fix: explicit edges, no padding shorthand (see Page05Transits.tsx)
  emeraldLine: { position: 'absolute', top: 18.75, left: PAGE.marginH, width: 44, height: 2.5, backgroundColor: C.emerald },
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

  cardsRow: { flexDirection: 'row', gap: 16, marginBottom: 24, alignItems: 'stretch' },
  card: {
    flex: 1, padding: 18,
    ...BOX,
    gap: 10,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'baseline', gap: 10 },
  cardLabel: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.inkSoft,
  },
  cardNumber: { fontFamily: F.display, fontSize: 24, fontWeight: 700, color: C.emeraldInk, lineHeight: 1.0 },
  cardSubLabel: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.emeraldInk, marginTop: 2,
  },
  cardTheme: { fontFamily: F.sans, fontSize: 11, fontWeight: 300, color: C.base, lineHeight: 1.55, },

  balanceRow: { paddingTop: 8, borderTopWidth: 0.5, borderTopColor: 'rgba(13,13,14,0.08)', gap: 6 },
  balanceLine: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  balanceGlyph: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, width: 34, paddingTop: 1,
  },
  balanceGlyphOver: { color: C.emeraldInk },
  balanceGlyphUnder: { color: C.inkSoft },
  balanceText: { flex: 1, fontFamily: F.sans, fontSize: 9.5, fontWeight: 300, color: C.base, lineHeight: 1.45, },

  // Synthesis footer note
  synthesisNote: {
    padding: 16, ...BOX,
  },
  synthesisText: { fontFamily: F.sans, fontSize: 11, fontWeight: 300, color: C.base, lineHeight: 1.6, fontStyle: 'italic' },

  missingBlock: {
    padding: 20, ...BOX, gap: 8,
  },
  missingTitle: { fontFamily: F.display, fontSize: 18, fontWeight: 400, color: C.base, lineHeight: 1.2 },
  missingText: { fontFamily: F.sans, fontSize: 11, fontWeight: 300, color: C.base, lineHeight: 1.5, },

  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: PAGE.marginH, paddingBottom: 38,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  footerText: { fontFamily: F.sans, fontSize: 8, letterSpacing: 1.2, color: C.inkSoft, textTransform: 'uppercase' },
  pageNum: { fontFamily: F.sans, fontSize: 8, color: C.inkSoft },
});

interface Props {
  data: Pick<ReportData, 'soulUrge' | 'personality' | 'hasFullName' | 'firstName'>;
}

export default function Page03SoulUrgePersonality({ data }: Props) {
  const soulUrgeContent = SOUL_URGE_CONTENT[data.soulUrge];
  const personalityContent = PERSONALITY_CONTENT[data.personality];

  return (
    <Page size="LETTER" style={S.page}>
      <TechnicalLines />

      <View style={S.emeraldLine} />
      <View style={S.content}>
        <View fixed>
          <Text style={S.sectionTag}><EditionText standalone="Advanced Report · The Road" sovereign="Book Two · The Road" /></Text>
          <Text style={S.heading}>The Craving and the Mask</Text>
        </View>
        <Text style={S.subheading}>
          Two more layers from the same name — what actually satisfies you once the noise
          clears, and what people register about you before they know anything real.
        </Text>
        <View style={S.headingRule} />

        {data.hasFullName && soulUrgeContent && personalityContent ? (
          <>
            <View style={S.cardsRow}>
              <View style={S.card}>
                <View style={S.cardHeader}>
                  <Text style={S.cardLabel}>Soul Urge</Text>
                  <Text style={S.cardNumber}>{data.soulUrge}</Text>
                </View>
                <Text style={S.cardSubLabel}>From the vowels of your name</Text>
                <Text style={S.cardTheme}>{soulUrgeContent.theme}</Text>
                <View style={S.balanceRow}>
                  <View style={S.balanceLine}>
                    <Text style={[S.balanceGlyph, S.balanceGlyphOver]}>Over</Text>
                    <Text style={S.balanceText}>{soulUrgeContent.overexpressed}</Text>
                  </View>
                  <View style={S.balanceLine}>
                    <Text style={[S.balanceGlyph, S.balanceGlyphUnder]}>Under</Text>
                    <Text style={S.balanceText}>{soulUrgeContent.underexpressed}</Text>
                  </View>
                </View>
              </View>

              <View style={S.card}>
                <View style={S.cardHeader}>
                  <Text style={S.cardLabel}>Personality</Text>
                  <Text style={S.cardNumber}>{data.personality}</Text>
                </View>
                <Text style={S.cardSubLabel}>From the consonants of your name</Text>
                <Text style={S.cardTheme}>{personalityContent.theme}</Text>
                <View style={S.balanceRow}>
                  <View style={S.balanceLine}>
                    <Text style={[S.balanceGlyph, S.balanceGlyphOver]}>Over</Text>
                    <Text style={S.balanceText}>{personalityContent.overexpressed}</Text>
                  </View>
                  <View style={S.balanceLine}>
                    <Text style={[S.balanceGlyph, S.balanceGlyphUnder]}>Under</Text>
                    <Text style={S.balanceText}>{personalityContent.underexpressed}</Text>
                  </View>
                </View>
              </View>
            </View>

            <View style={S.synthesisNote}>
              <Text style={S.synthesisText}>
                The gap between these two numbers is worth noticing on its own: when Soul Urge
                and Personality point in different directions, what you crave privately and
                what people read from you at first glance are two different signals — neither
                one is the "real" you more than the other.
              </Text>
            </View>
          </>
        ) : (
          <View style={S.missingBlock}>
            <Text style={S.missingTitle}>This Layer Requires Your Full Birth Name</Text>
            <Text style={S.missingText}>
              Soul Urge and Personality are calculated from the vowels and consonants of your
              full birth name, respectively. Add it at 3dimensions.guide to unlock this page.
            </Text>
          </View>
        )}
      </View>

      <View style={S.footer} fixed>
        <Text style={S.footerText}><EditionText standalone="T3D Advanced Report" sovereign={SOVEREIGN_FOOTER} /></Text>
        <Text style={S.pageNum} render={({ pageNumber }) => pageNumber} />
      </View>
    </Page>
  );
}
