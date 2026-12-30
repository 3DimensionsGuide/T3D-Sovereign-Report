/**
 * Page 20 — Your Birthday & Attitude
 * Birthday number (birth day) and Attitude number (month + day).
 * Concise language. Both shown in compound/reduced form where applicable.
 * Reader need: "What is my first impression / daily stance?"
 */

import React from 'react';
import { Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import { BOX, TechnicalLines } from '../shared/PageComponents';
import { C, F, PAGE } from '../tokens';
import { ATTITUDE_DESCRIPTIONS, BIRTHDAY_DESCRIPTIONS } from './road-content';
import type { ReportData } from '../tokens';
import { EditionText, SOVEREIGN_FOOTER } from '../shared/edition';

const S = StyleSheet.create({
  page: { paddingBottom: PAGE.marginV, backgroundColor: '#F5F5F3', padding: 0, fontFamily: F.sans },
  emeraldLine: { position: 'absolute', top: 18.75, left: PAGE.marginH, width: 44, height: 2.5, backgroundColor: C.emerald },
  content: {
    flex: 1, paddingHorizontal: PAGE.marginH,
    paddingTop: 40,
  },
  sectionTag: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.inkSoft, marginBottom: 7,
  },
  heading: {
    fontFamily: F.display, fontSize: 24, fontWeight: 400,
    color: C.base, lineHeight: 1.15, marginBottom: 6,
  },
  subheading: {
    fontFamily: F.sans, fontSize: 11, fontWeight: 300,
    color: C.inkSoft, lineHeight: 1.5, marginBottom: 14, maxWidth: 460,
  },
  headingRule: {
    width: PAGE.contentWidth, height: 0.5,
    backgroundColor: C.base, opacity: 0.1, marginBottom: 20,
  },

  // ── Two number blocks side by side ────────────────────────────────────────
  twoCol: { flexDirection: 'row', gap: 20, marginBottom: 28 },

  numberBlock: {
    flex: 1, padding: 20,
    ...BOX, gap: 8,
  },

  numberBlockLabel: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.inkSoft,
  },

  // Compound display (e.g., "30/3")
  compoundDisplay: {
    flexDirection: 'row', alignItems: 'baseline', gap: 4,
  },
  compoundMain: {
    fontFamily: F.display, fontSize: 32, fontWeight: 700,
    color: C.emeraldInk, lineHeight: 1.0,
  },
  compoundSep: {
    fontFamily: F.sans, fontSize: 18, fontWeight: 300,
    color: C.parchmentDim,
  },
  compoundReduced: {
    fontFamily: F.display, fontSize: 24, fontWeight: 400,
    color: C.emeraldInk,
  },

  numberName: {
    fontFamily: F.display, fontSize: 14, fontWeight: 400,
    fontStyle: 'italic', color: C.base, lineHeight: 1.2,
  },

  // ── Description blocks ────────────────────────────────────────────────────
  descBlock: {
    marginBottom: 20, gap: 8,
  },
  descLabel: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.emeraldInk,
  },
  descText: {
    fontFamily: F.sans, fontSize: 11, fontWeight: 300,
    color: C.base, lineHeight: 1.5, },

  // ── Calculation note ──────────────────────────────────────────────────────
  calcNote: {
    padding: 12, ...BOX,
  },
  calcNoteLabel: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.emeraldInk, marginBottom: 5,
  },
  calcNoteText: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 300,
    color: C.base, lineHeight: 1.5, },

  footer: { position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: PAGE.marginH, paddingBottom: 38,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  footerText: {
    fontFamily: F.sans, fontSize: 8, letterSpacing: 1.2,
    color: C.inkSoft, textTransform: 'uppercase',
  },
  pageNum: { fontFamily: F.sans, fontSize: 8, color: C.inkSoft },
});

// Get description for birthday (day of birth, 1–31)
function getBirthdayDesc(birthdayNumber: number, rawDay: number): string {
  // Use raw day if in table, else use root number
  return BIRTHDAY_DESCRIPTIONS[rawDay]
    ?? BIRTHDAY_DESCRIPTIONS[birthdayNumber]
    ?? `Birth day ${rawDay} carries the foundational energy of the ${birthdayNumber}.`;
}

interface Props {
  data: Pick<ReportData,
    'birthdayNumber' | 'birthdayDisplay' |
    'attitudeNumber' | 'attitudeDisplay' |
    'birthDate'
  >;
}

export default function Page20BirthdayAttitude({ data }: Props) {
  // Extract raw day from birthDate for description lookup
  const rawDay = data.birthDate
    ? parseInt(data.birthDate.split('-')[2] ?? '1', 10)
    : data.birthdayNumber;

  const birthdayDesc = getBirthdayDesc(data.birthdayNumber, rawDay);
  const attitudeDesc = ATTITUDE_DESCRIPTIONS[data.attitudeNumber]
    ?? `Your Attitude Number ${data.attitudeNumber} shapes the energy you lead with in new encounters.`;

  // Parse compound display — e.g., "30/3" → compound="30", reduced="3"
  const bdParts = data.birthdayDisplay.includes('/')
    ? data.birthdayDisplay.split('/')
    : [data.birthdayDisplay, data.birthdayDisplay];
  const atParts = data.attitudeDisplay.includes('/')
    ? data.attitudeDisplay.split('/')
    : [data.attitudeDisplay, data.attitudeDisplay];

  return (
    <Page size="LETTER" style={S.page}>
      <TechnicalLines />

      <View style={S.emeraldLine} />
      <View style={S.content}>
        <Text style={S.sectionTag}>Section IV — The Road</Text>
        <Text style={S.heading}>Your Birthday & Attitude</Text>
        <Text style={S.subheading}>
          Two secondary Road numbers that shape daily stance and first impression.
        </Text>
        <View style={S.headingRule} />

        {/* Two number blocks */}
        <View style={S.twoCol}>
          {/* Birthday number */}
          <View style={S.numberBlock}>
            <Text style={S.numberBlockLabel}>Birthday Number</Text>
            <View style={S.compoundDisplay}>
              {bdParts[0] !== bdParts[1] ? (
                <>
                  <Text style={S.compoundMain}>{bdParts[0]}</Text>
                  <Text style={S.compoundSep}>/</Text>
                  <Text style={S.compoundReduced}>{bdParts[1]}</Text>
                </>
              ) : (
                <Text style={S.compoundMain}>{bdParts[0]}</Text>
              )}
            </View>
            <Text style={S.numberName}>Day of birth · daily stance</Text>
          </View>

          {/* Attitude number */}
          <View style={S.numberBlock}>
            <Text style={S.numberBlockLabel}>Attitude Number</Text>
            <View style={S.compoundDisplay}>
              {atParts[0] !== atParts[1] ? (
                <>
                  <Text style={S.compoundMain}>{atParts[0]}</Text>
                  <Text style={S.compoundSep}>/</Text>
                  <Text style={S.compoundReduced}>{atParts[1]}</Text>
                </>
              ) : (
                <Text style={S.compoundMain}>{atParts[0]}</Text>
              )}
            </View>
            <Text style={S.numberName}>Month + Day · first impression</Text>
          </View>
        </View>

        {/* Birthday description */}
        <View style={S.descBlock}>
          <Text style={S.descLabel}>Birthday Number {data.birthdayDisplay} — Daily Stance</Text>
          <Text style={S.descText}>{birthdayDesc}</Text>
        </View>

        {/* Attitude description */}
        <View style={S.descBlock}>
          <Text style={S.descLabel}>Attitude Number {data.attitudeDisplay} — First Impression</Text>
          <Text style={S.descText}>{attitudeDesc}</Text>
        </View>

        {/* Calculation transparency */}
        <View style={S.calcNote}>
          <Text style={S.calcNoteLabel}>How These Are Calculated</Text>
          <Text style={S.calcNoteText}>
            Birthday Number: the day of birth reduced to a single digit (master numbers preserved).{'\n'}
            Attitude Number: birth month digits + birth day digits, reduced. Both shown in compound/reduced form — the compound layer carries contextual texture; the reduced number is the operative energy.
          </Text>
        </View>
      </View>

      <View style={S.footer} fixed>
        <Text style={S.footerText}><EditionText standalone="The Base Report" sovereign={SOVEREIGN_FOOTER} /></Text>
        <Text style={S.pageNum} render={({ pageNumber }) => pageNumber} />
      </View>
    </Page>
  );
}
