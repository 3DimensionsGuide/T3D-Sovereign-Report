/**
 * Page 15 — Your Open Terrain
 * Open centers as sensitivity, amplification, and wisdom — not defects.
 * Maximum 3 high-impact themes selected by priority.
 */

import React from 'react';
import { Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import { BOX, TechnicalLines } from '../shared/PageComponents';
import { C, F, PAGE } from '../tokens';
import { ALL_CENTERS, OPEN_CENTER_THEMES } from './hd-content';
import type { ReportData } from '../tokens';
import { EditionText, SOVEREIGN_FOOTER } from '../shared/edition';

const S = StyleSheet.create({
  page: { paddingBottom: PAGE.marginV, backgroundColor: '#F5F5F3', padding: 0, fontFamily: F.sans },
  amberLine: { position: 'absolute', top: 18.75, left: PAGE.marginH, width: 44, height: 2.5, backgroundColor: C.amber },
  content: { flex: 1, paddingHorizontal: PAGE.marginH, paddingTop: 40,},

  sectionTag: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.inkSoft, marginBottom: 7,
  },
  heading: { fontFamily: F.display, fontSize: 24, fontWeight: 400, color: C.base, lineHeight: 1.15, marginBottom: 6 },
  subheading: {
    fontFamily: F.sans, fontSize: 11, fontWeight: 300, color: C.inkSoft,
    lineHeight: 1.5, marginBottom: 14, maxWidth: 460,
  },
  headingRule: { width: PAGE.contentWidth, height: 0.5, backgroundColor: C.base, opacity: 0.1, marginBottom: 20 },

  // Theme blocks
  themeList: { flexDirection: 'column', gap: 0 },
  themeBlock: {
    paddingVertical: 11, paddingHorizontal: 0,
    borderBottomWidth: 0.5, borderBottomColor: C.hair, borderBottomStyle: 'solid',
    gap: 8,
  },
  themeBlockLast: { paddingVertical: 11, paddingHorizontal: 0, gap: 7 },

  themeHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  themeOpenBadge: {
    paddingHorizontal: 8, paddingVertical: 3,
    ...BOX,
  },
  themeOpenText: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.inkSoft,
  },
  themeTitle: { fontFamily: F.display, fontSize: 14, fontWeight: 400, color: C.base },

  // Three rows: sensitivity / wisdom / reframe
  themeRows: { flexDirection: 'column', gap: 5 },
  themeRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  themeRowLabel: {
    width: 70, flexShrink: 0,
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.inkSoft, marginTop: 1,
  },
  themeRowText: {
    flex: 1, fontFamily: F.sans, fontSize: 11, fontWeight: 300,
    color: C.base, lineHeight: 1.42, },
  themeNotDefect: {
    flex: 1, fontFamily: F.display, fontSize: 11, fontWeight: 400,
    fontStyle: 'italic', color: C.base, lineHeight: 1.55, },

  // Closing note
  note: {
    marginTop: 4, paddingTop: 11,
    borderTopWidth: 0.5, borderTopColor: C.hair, borderTopStyle: 'solid',
  },
  noteText: {
    fontFamily: F.display, fontSize: 11, fontWeight: 400, fontStyle: 'italic',
    color: C.base, lineHeight: 1.5, },

  footer: { position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: PAGE.marginH, paddingBottom: 38,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  footerText: { fontFamily: F.sans, fontSize: 8, letterSpacing: 1.2, color: C.inkSoft, textTransform: 'uppercase' },
  pageNum: { fontFamily: F.sans, fontSize: 8, color: C.inkSoft },
});

interface Props {
  data: Pick<ReportData, 'hdDefinedCenters'>;
}

export default function Page15OpenTerrain({ data }: Props) {
  // Derive open centers
  const defined = new Set(data.hdDefinedCenters);
  const openCenters = ALL_CENTERS.filter(c => !defined.has(c));

  // Select top 3 by priority
  const themes = openCenters
    .map(center => ({ center, theme: OPEN_CENTER_THEMES[center] }))
    .filter(({ theme }) => !!theme)
    .sort((a, b) => (b.theme?.priority ?? 0) - (a.theme?.priority ?? 0))
    .slice(0, 3);

  return (
    <Page size="LETTER" style={S.page}>
      <TechnicalLines />

      <View style={S.amberLine} />
      <View style={S.content}>
        <Text style={S.sectionTag}>Section III — The Vehicle</Text>
        <Text style={S.heading}>Your Open Terrain</Text>
        <Text style={S.subheading}>
          Open centers are places of sensitivity and amplification — not weakness. Over time, they become sources of nuanced wisdom that defined centers rarely produce.
        </Text>
        <View style={S.headingRule} />

        <View style={S.themeList}>
          {themes.map(({ theme }, i) => (
            <View key={theme!.title} style={i === themes.length - 1 ? S.themeBlockLast : S.themeBlock}>
              <View style={S.themeHeaderRow}>
                <View style={S.themeOpenBadge}>
                  <Text style={S.themeOpenText}>Open</Text>
                </View>
                <Text style={S.themeTitle}>{theme!.title}</Text>
              </View>
              <View style={S.themeRows}>
                <View style={S.themeRow}>
                  <Text style={S.themeRowLabel}>Sensitivity</Text>
                  <Text style={S.themeRowText}>{theme!.sensitivity}</Text>
                </View>
                <View style={S.themeRow}>
                  <Text style={S.themeRowLabel}>Wisdom</Text>
                  <Text style={S.themeRowText}>{theme!.wisdom}</Text>
                </View>
                <View style={S.themeRow}>
                  <Text style={S.themeRowLabel}>Reframe</Text>
                  <Text style={S.themeNotDefect}>{theme!.notDefect}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        <View style={S.note}>
          <Text style={S.noteText}>
            Open terrain is where you learn about the world — by amplifying what moves through you. The wisdom is not in suppressing the sensitivity. It is in learning to recognize whose energy you are carrying.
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
