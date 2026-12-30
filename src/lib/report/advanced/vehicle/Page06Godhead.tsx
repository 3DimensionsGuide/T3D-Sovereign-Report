/**
 * Advanced Sovereign Report — Vehicle Section — Your Godhead
 *
 * Fifth "architecture" page (after Definition, Bridges, Circuitry, Incarnation
 * Cross). Where Page05 named the four literal gates of the reader's cross and
 * its Right/Juxtaposition/Left Angle family, this page goes one layer deeper:
 * the mythic archetype governing the whole cross, determined solely by the
 * gate of the Personality (conscious) Sun.
 *
 * There are 16 Godheads across 4 Quarters of the wheel (Initiation,
 * Civilization, Duality, Mutation) — a clean, non-overlapping partition of
 * all 64 gates, verified against T3D's source library (section3/
 * godhead-content.ts has the full provenance note). calculateGodhead() in
 * tokens.ts resolves the reader's one Godhead from hdActiveGates; this page
 * opens with a general "What Is A Godhead?" mechanism explainer, then
 * displays the reader's specific Godhead, its Quarter, its keynote passage,
 * and the source gate that produced it. The integrated/distorted (light vs
 * shadow) expression of that same Godhead continues on the companion page,
 * Page07GodheadLightShadow.tsx, which needs more room than fits here.
 *
 * GODHEAD_MECHANISM and each content block below vary in length by reader
 * (the mechanism text is fixed, but the godhead keynote/theme/gate-card
 * text is data-dependent), so each gets `wrap={false}` + `minPresenceAhead`
 * per Page05Transits.tsx's documented fix for the same orphan-blank-page
 * failure mode — see CARD_MIN_PRESENCE_AHEAD's docblock in PageComponents.tsx.
 */

import React from 'react';
import { Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import { BOX, CARD_MIN_PRESENCE_AHEAD, TechnicalLines } from '../../shared/PageComponents';
import { C, F, PAGE, calculateGodhead } from '../../tokens';
import { GATE_KEYNOTES } from '../../section3/gate-content';
import { GODHEAD_MECHANISM } from '../../section3/godhead-content';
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
  headingRule: { width: PAGE.contentWidth, height: 0.5, backgroundColor: C.base, opacity: 0.1, marginBottom: 14 },

  mechanismBlock: {
    padding: 13, ...BOX,
    marginBottom: 14,
  },
  mechanismLabel: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 700,
    color: C.amberInk, marginBottom: 6,
  },
  mechanismText: {
    fontFamily: F.sans, fontSize: 11, fontWeight: 300, color: C.base, lineHeight: 1.45, },

  // Godhead name display — the star of the page
  godheadBlock: { marginBottom: 6 },
  godheadLabel: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500,
    color: C.inkSoft, marginBottom: 4,
  },
  godheadName: {
    fontFamily: F.display, fontSize: 32, fontWeight: 700, color: C.amberInk, lineHeight: 1.1,
  },
  archetypeText: {
    fontFamily: F.display, fontSize: 14, fontStyle: 'italic', color: C.base, marginTop: 3, marginBottom: 7,
  },
  nameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  quarterTag: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 700,
    color: C.base, backgroundColor: C.amber,
    paddingVertical: 3, paddingHorizontal: 8, borderRadius: 3,
  },
  quarterThemeText: {
    fontFamily: F.sans, fontSize: 11, fontWeight: 300, fontStyle: 'italic', color: C.base, lineHeight: 1.4, maxWidth: 440,
  },

  // Main keynote passage
  meaningBlock: {
    padding: 14, ...BOX,
    marginBottom: 14,
  },
  meaningText: {
    fontFamily: F.sans, fontSize: 11, fontWeight: 300, color: C.base, lineHeight: 1.5, },

  // Source gate card
  gateGridLabel: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500,
    color: C.inkSoft, marginBottom: 7,
  },
  gateCard: {
    padding: 13, ...BOX,
  },
  gateCardRole: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 700, color: C.amberInk,
    marginBottom: 5,
  },
  gateCardName: {
    fontFamily: F.display, fontSize: 14, fontStyle: 'italic', color: C.base, marginBottom: 5,
  },
  gateCardMeaning: {
    fontFamily: F.sans, fontSize: 11, fontWeight: 400, color: C.base, lineHeight: 1.45,
    paddingTop: 6, borderTopWidth: 0.5, borderTopColor: C.hair, borderTopStyle: 'solid',
  },

  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: PAGE.marginH, paddingBottom: 38,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  footerText: { fontFamily: F.sans, fontSize: 8, letterSpacing: 1.2, color: C.inkSoft, textTransform: 'uppercase' },
  pageNum: { fontFamily: F.sans, fontSize: 8, color: C.inkSoft },
});

interface Props {
  data: Pick<ReportData, 'hdActiveGates'>;
}

export default function Page06Godhead({ data }: Props) {
  const result = calculateGodhead(data.hdActiveGates);
  const { godhead, personalitySunGate } = result;
  const sourceKeynote = personalitySunGate ? GATE_KEYNOTES[personalitySunGate] : undefined;

  return (
    <Page size="LETTER" style={S.page}>
      <TechnicalLines />

      <View style={S.amberLine} />
      <View style={S.content}>
        <View fixed>
          <Text style={S.sectionTag}><EditionText standalone="Advanced Report · The Vehicle" sovereign="Book Two · The Vehicle" /></Text>
          <Text style={S.heading}>Your Godhead</Text>
        </View>
        <Text style={S.subheading}>
          One layer beneath your Incarnation Cross sits its mythic face — a single archetype,
          set entirely by the gate of your Personality Sun, that governs the whole of your
          life&rsquo;s theme.
        </Text>
        <View style={S.headingRule} />

        <View style={S.mechanismBlock} wrap={false} minPresenceAhead={CARD_MIN_PRESENCE_AHEAD}>
          <Text style={S.mechanismLabel}>What Is A Godhead?</Text>
          <Text style={S.mechanismText}>{GODHEAD_MECHANISM}</Text>
        </View>

        {godhead ? (
          <>
            <View style={S.godheadBlock} wrap={false} minPresenceAhead={CARD_MIN_PRESENCE_AHEAD}>
              <Text style={S.godheadLabel}>Your Godhead</Text>
              <View style={S.nameRow}>
                <Text style={S.godheadName}>{godhead.name}</Text>
                <Text style={S.quarterTag}>Quarter of {godhead.quarter}</Text>
              </View>
              <Text style={S.archetypeText}>{godhead.archetype}</Text>
            </View>
            <Text style={S.quarterThemeText}>{godhead.quarterTheme}</Text>

            <View style={{ height: 10 }} />

            <View style={S.meaningBlock} wrap={false} minPresenceAhead={CARD_MIN_PRESENCE_AHEAD}>
              <Text style={S.meaningText}>{godhead.keynote}</Text>
            </View>

            <Text style={S.gateGridLabel}>The Gate Behind This Reading</Text>
            <View style={S.gateCard} wrap={false}>
              <Text style={S.gateCardRole}>Personality Sun · Gate {personalitySunGate}</Text>
              {sourceKeynote && <Text style={S.gateCardName}>{sourceKeynote.ichingName}</Text>}
              {sourceKeynote && <Text style={S.gateCardMeaning}>{sourceKeynote.coreMeaning}</Text>}
            </View>
          </>
        ) : (
          <View style={S.meaningBlock}>
            <Text style={S.meaningText}>
              Your Personality Sun activation wasn&rsquo;t available to resolve a Godhead reading.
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
