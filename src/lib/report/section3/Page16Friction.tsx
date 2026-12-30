/**
 * Page 16 — Vehicle Friction & Recalibration
 * "When this vehicle is forced, it sounds like..."
 * Not-Self voice pattern, authority distortion, one reset practice.
 */

import React from 'react';
import { Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import { LENS_ON_DARK, BOX, PANEL, TechnicalLines } from '../shared/PageComponents';
import { C, F, PAGE } from '../tokens';
import { forAuthority } from '@/lib/report/schema/authority';
import { NOT_SELF_VOICE, AUTHORITY_DISTORTION, AUTHORITY_CONTENT } from './hd-content';
import type { ReportData } from '../tokens';
import { EditionText, SOVEREIGN_FOOTER } from '../shared/edition';

const S = StyleSheet.create({
  page: { paddingBottom: PAGE.marginV, backgroundColor: '#F5F5F3', padding: 0, fontFamily: F.sans },
  amberLine: { position: 'absolute', top: 18.75, left: PAGE.marginH, width: 44, height: 2.5, backgroundColor: C.amber },
  content: { flex: 1, paddingHorizontal: PAGE.marginH, paddingTop: 40,},

  sectionTag: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.inkSoft, marginBottom: 7,
  },
  heading: { fontFamily: F.display, fontSize: 24, fontWeight: 400, color: C.base, lineHeight: 1.15, marginBottom: 14 },
  headingRule: { width: PAGE.contentWidth, height: 0.5, backgroundColor: C.base, opacity: 0.1, marginBottom: 20 },

  // "When the vehicle is forced" section
  forcedLabel: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.crimsonInk,
    marginBottom: 10,
  },
  forcedIntro: {
    fontFamily: F.display, fontSize: 11, fontWeight: 400, fontStyle: 'italic',
    color: C.base, lineHeight: 1.4, marginBottom: 14, },

  // Voice examples
  voiceList: { gap: 8, marginBottom: 20 },
  voiceItem: {
    padding: '10 14',
    ...BOX,
  },
  voiceText: {
    fontFamily: F.display, fontSize: 11, fontWeight: 400, fontStyle: 'italic',
    color: C.base, lineHeight: 1.4,
  },

  // Authority distortion block
  distortionBlock: {
    padding: 14,
    ...BOX,
    marginBottom: 20,
    gap: 5,
  },
  distortionLabel: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.amberInk,
  },
  distortionTitle: {
    fontFamily: F.display, fontSize: 11, fontWeight: 400, color: C.base,
  },
  distortionText: {
    fontFamily: F.sans, fontSize: 11, fontWeight: 300,
    color: C.base, lineHeight: 1.5, },

  // Reset block
  resetBlock: {
    padding: 16, ...PANEL, gap: 6,
  },
  resetLabel: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: LENS_ON_DARK.vehicle, },
  resetTitle: { fontFamily: F.display, fontSize: 11, fontWeight: 400, color: C.parchment },
  resetText: {
    fontFamily: F.sans, fontSize: 11, fontWeight: 300,
    color: C.parchment, lineHeight: 1.5, },

  footer: { position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: PAGE.marginH, paddingBottom: 38,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  footerText: { fontFamily: F.sans, fontSize: 8, letterSpacing: 1.2, color: C.inkSoft, textTransform: 'uppercase' },
  pageNum: { fontFamily: F.sans, fontSize: 8, color: C.inkSoft },
});

interface Props {
  data: Pick<ReportData, 'hdType' | 'hdAuthority' | 'hdNotSelf'>;
}

export default function Page16Friction({ data }: Props) {
  const voices = NOT_SELF_VOICE[data.hdType] ?? NOT_SELF_VOICE['Generator']!;

  const distortionText = forAuthority(AUTHORITY_DISTORTION, data.hdAuthority);
  const ac = forAuthority(AUTHORITY_CONTENT, data.hdAuthority);

  return (
    <Page size="LETTER" style={S.page}>
      <TechnicalLines />

      <View style={S.amberLine} />
      <View style={S.content}>
        <Text style={S.sectionTag}>Section III — The Vehicle</Text>
        <Text style={S.heading}>Vehicle Friction & Recalibration</Text>
        <View style={S.headingRule} />

        {/* Not-Self voice */}
        <Text style={S.forcedLabel}>When This Vehicle Is Forced, It Sounds Like…</Text>
        <Text style={S.forcedIntro}>
          The {data.hdNotSelf || 'Not-Self'} theme has a voice. These are the sentences it uses — the ones that feel like reasoning but are actually signals that you've moved outside your design.
        </Text>

        <View style={S.voiceList}>
          {voices.map((voice, i) => (
            <View key={i} style={S.voiceItem}>
              <Text style={S.voiceText}>{voice}</Text>
            </View>
          ))}
        </View>

        {/* Authority distortion */}
        <View style={S.distortionBlock}>
          <Text style={S.distortionLabel}>{data.hdAuthority} Authority — When Distorted</Text>
          <Text style={S.distortionText}>{distortionText}</Text>
        </View>

        {/* Reset */}
        <View style={S.resetBlock}>
          <Text style={S.resetLabel}>Recalibration Practice</Text>
          <Text style={S.resetTitle}>{ac.reset.title}</Text>
          <Text style={S.resetText}>This is the practice from your Authority page. Go back to it whenever you hear one of these sentences. The next page spreads it over seven days, with room to write.</Text>
        </View>
      </View>

      <View style={S.footer} fixed>
        <Text style={S.footerText}><EditionText standalone="The Base Report" sovereign={SOVEREIGN_FOOTER} /></Text>
        <Text style={S.pageNum} render={({ pageNumber }) => pageNumber} />
      </View>
    </Page>
  );
}
