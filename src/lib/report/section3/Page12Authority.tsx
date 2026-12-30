/**
 * Page 12 — Your Authority: The Way You Know
 * The most important Vehicle page.
 * Decision-making mechanism, false urgency pattern, do/do not table, reset practice.
 */

import React from 'react';
import { Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import { LENS_ON_DARK, BOX, DrawnMark, PANEL, TechnicalLines } from '../shared/PageComponents';
import { C, F, PAGE } from '../tokens';
import { forAuthority } from '@/lib/report/schema/authority';
import { AUTHORITY_CONTENT } from './hd-content';
import type { ReportData } from '../tokens';
import { EditionText, SOVEREIGN_FOOTER } from '../shared/edition';

const S = StyleSheet.create({
  page: { paddingBottom: PAGE.marginV, backgroundColor: '#F5F5F3', padding: 0, fontFamily: F.sans },
  amberLine: { position: 'absolute', top: 18.75, left: PAGE.marginH, width: 44, height: 2.5, backgroundColor: C.amber },

  content: {
    flex: 1, paddingHorizontal: PAGE.marginH,
    paddingTop: 40,
  },

  sectionTag: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.inkSoft, marginBottom: 7,
  },
  headingRow: { flexDirection: 'row', alignItems: 'baseline', gap: 12, marginBottom: 6 },
  heading: {
    fontFamily: F.display, fontSize: 24, fontWeight: 400, color: C.base, lineHeight: 1.15,
  },
  authorityBadge: {
    fontFamily: F.display, fontSize: 14, fontWeight: 400, fontStyle: 'italic',
    color: C.amberInk,
  },
  headingRule: {
    width: PAGE.contentWidth, height: 0.5,
    backgroundColor: C.base, opacity: 0.1, marginBottom: 20,
  },

  // ── Most important label ────────────────────────────────────────────────
  importantBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    marginBottom: 16,
  },
  importantLine: { width: 24, height: 0.5, backgroundColor: C.amberDim },
  importantText: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.amberInk,
  },

  // ── Mechanism block ───────────────────────────────────────────────────────
  blockLabel: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.inkSoft,
    marginBottom: 6,
  },
  bodyText: {
    fontFamily: F.sans, fontSize: 11, fontWeight: 300,
    color: C.base, lineHeight: 1.5, marginBottom: 14,
  },

  // ── False urgency block ───────────────────────────────────────────────────
  urgencyBlock: {
    padding: 14, marginBottom: 16,
    ...BOX,
  },
  urgencyLabel: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.amberInk, marginBottom: 5,
  },
  urgencyText: {
    fontFamily: F.sans, fontSize: 11, fontWeight: 300,
    color: C.base, lineHeight: 1.5, },

  // ── Do / Do Not table ─────────────────────────────────────────────────────
  tableRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  tableCol: { flex: 1, gap: 0 },
  tableHeader: {
    padding: '8 12', marginBottom: 0,
    flexDirection: 'row', alignItems: 'center', gap: 6,
  },
  tableHeaderDo: { backgroundColor: C.emeraldInk },
  tableHeaderDoNot: { backgroundColor: C.crimsonInk },
  tableHeaderText: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 700, color: C.parchment,
  },
  tableItem: {
    flexDirection: 'row', gap: 8, padding: '7 12',
    alignItems: 'flex-start',
    borderBottomWidth: 0.5, borderBottomColor: 'rgba(13,13,14,0.08)',
  },
  tableItemLast: {
    flexDirection: 'row', gap: 8, padding: '7 12', alignItems: 'flex-start',
  },
  tableMark: { width: 10, paddingTop: 3, flexShrink: 0 },
  tableText: {
    flex: 1, fontFamily: F.sans, fontSize: 11,
    fontWeight: 300, color: C.base, lineHeight: 1.55, },

  // ── Reset practice ─────────────────────────────────────────────────────────
  resetBlock: {
    padding: 14, ...PANEL, gap: 6,
  },
  resetLabel: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: LENS_ON_DARK.vehicle, },
  resetTitle: {
    fontFamily: F.display, fontSize: 11, fontWeight: 400, color: C.parchment,
  },
  resetText: {
    fontFamily: F.sans, fontSize: 11, fontWeight: 300,
    color: C.parchment, lineHeight: 1.5, },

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

interface Props {
  data: Pick<ReportData, 'hdAuthority'>;
}

export default function Page12Authority({ data }: Props) {
  const ac = forAuthority(AUTHORITY_CONTENT, data.hdAuthority);

  return (
    <Page size="LETTER" style={S.page}>
      <TechnicalLines />

      <View style={S.amberLine} />

      <View style={S.content}>
        <Text style={S.sectionTag}>Section III — The Vehicle</Text>
        <View style={S.headingRow}>
          <Text style={S.heading}>Your Authority:</Text>
          <Text style={S.authorityBadge}>{data.hdAuthority}</Text>
        </View>
        <View style={S.headingRule} />

        {/* Most important label */}
        <View style={S.importantBanner}>
          <View style={S.importantLine} />
          <Text style={S.importantText}>The most important page in your Vehicle section</Text>
          <View style={S.importantLine} />
        </View>

        {/* Mechanism */}
        <Text style={S.blockLabel}>How It Works</Text>
        <Text style={S.bodyText}>{ac.mechanism}</Text>

        {/* False urgency */}
        <View style={S.urgencyBlock}>
          <Text style={S.urgencyLabel}>The Pattern That Overrides It</Text>
          <Text style={S.urgencyText}>{ac.falseUrgency}</Text>
        </View>

        {/* Do / Do Not table */}
        <View style={S.tableRow}>
          {/* DO column */}
          <View style={S.tableCol}>
            <View style={[S.tableHeader, S.tableHeaderDo]}>
              <Text style={S.tableHeaderText}>DO</Text>
            </View>
            {ac.doList.map((item, i) => (
              <View key={i} style={i === ac.doList.length - 1 ? S.tableItemLast : S.tableItem}>
                <View style={S.tableMark}><DrawnMark kind="check" color={C.emerald} /></View>
                <Text style={S.tableText}>{item}</Text>
              </View>
            ))}
          </View>

          {/* DO NOT column */}
          <View style={S.tableCol}>
            <View style={[S.tableHeader, S.tableHeaderDoNot]}>
              <Text style={S.tableHeaderText}>DO NOT</Text>
            </View>
            {ac.doNotList.map((item, i) => (
              <View key={i} style={i === ac.doNotList.length - 1 ? S.tableItemLast : S.tableItem}>
                <View style={S.tableMark}><DrawnMark kind="cross" color={C.crimson} size={7} /></View>
                <Text style={S.tableText}>{item}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Reset practice */}
        <View style={S.resetBlock}>
          <Text style={S.resetLabel}>Reset Practice</Text>
          <Text style={S.resetTitle}>{ac.reset.title}</Text>
          <Text style={S.resetText}>{ac.reset.instruction}</Text>
        </View>
      </View>

      <View style={S.footer} fixed>
        <Text style={S.footerText}><EditionText standalone="The Base Report" sovereign={SOVEREIGN_FOOTER} /></Text>
        <Text style={S.pageNum} render={({ pageNumber }) => pageNumber} />
      </View>
    </Page>
  );
}
