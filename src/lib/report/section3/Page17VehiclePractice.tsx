/**
 * Page 17 — Vehicle Field Practice
 * Seven-day Authority or Strategy experiment.
 * One daily observation question. Amber footer.
 */

import React from 'react';
import { Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import { LENS_ON_DARK, BOX, PANEL, TechnicalLines } from '../shared/PageComponents';
import { C, F, PAGE } from '../tokens';
import { forAuthority } from '@/lib/report/schema/authority';
import { TYPE_CONTENT, AUTHORITY_CONTENT } from './hd-content';
import type { ReportData } from '../tokens';

const S = StyleSheet.create({
  page: { paddingBottom: 20, backgroundColor: '#F5F5F3', padding: 0, fontFamily: F.sans },
  amberLine: { position: 'absolute', top: 18.75, left: PAGE.marginH, width: 44, height: 2.5, backgroundColor: C.amber },
  content: { flex: 1, paddingHorizontal: PAGE.marginH, paddingTop: 40,},

  sectionTag: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.inkSoft, marginBottom: 7,
  },
  headingRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
  headingPrefix: { fontFamily: F.sans, fontSize: 11, fontWeight: 400, color: C.inkSoft },
  heading: { fontFamily: F.display, fontSize: 24, fontWeight: 400, color: C.base, lineHeight: 1.15 },
  subheading: {
    fontFamily: F.sans, fontSize: 11, fontWeight: 300, color: C.inkSoft,
    lineHeight: 1.5, marginBottom: 14,
  },
  headingRule: { width: PAGE.contentWidth, height: 0.5, backgroundColor: C.base, opacity: 0.1, marginBottom: 20 },

  // Experiment banner
  banner: { padding: 16, ...PANEL, marginBottom: 16, gap: 4 },
  bannerLabel: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: LENS_ON_DARK.vehicle, },
  bannerTitle: {
    fontFamily: F.display, fontSize: 18, fontWeight: 400, color: C.parchment, lineHeight: 1.2,
  },

  // Premise
  premise: {
    fontFamily: F.sans, fontSize: 11, fontWeight: 300, color: C.base,
    lineHeight: 1.5, marginBottom: 20,
  },

  // Daily observation question
  observeLabel: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.inkSoft, marginBottom: 8,
  },
  observeBlock: {
    padding: 14, ...BOX, marginBottom: 20,
  },
  observeText: {
    fontFamily: F.display, fontSize: 11, fontWeight: 400, fontStyle: 'italic',
    color: C.base, lineHeight: 1.5,
  },

  // Seven-day tracker
  trackerLabel: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.inkSoft, marginBottom: 10,
  },
  trackerGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  trackerDay: {
    width: 65, height: 118, paddingVertical: 10, paddingHorizontal: 8,
    ...BOX,
    alignItems: 'center', gap: 4,
  },
  trackerDayNum: {
    fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.inkSoft,
  },
  trackerDayLine: { width: 48, height: 0.5, backgroundColor: C.base, opacity: 0.22, marginTop: 22 },

  // Amber footer band
  amberFooterBand: {
    backgroundColor: C.amber, paddingVertical: 14, paddingHorizontal: PAGE.marginH - 20, marginHorizontal: 20.3, marginBottom: 20.3,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  amberFooterLeft: {
    fontFamily: F.sans, fontSize: 8, fontWeight: 500,
    letterSpacing: 1.2, textTransform: 'uppercase', color: C.base,
  },
  amberFooterRight: {
    fontFamily: F.display, fontSize: 11, fontWeight: 400, fontStyle: 'italic', color: C.base,
  },
});

const DAYS = ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'];

interface Props {
  data: Pick<ReportData, 'hdType' | 'hdAuthority' | 'firstName'>;
}

export default function Page17VehiclePractice({ data }: Props) {
  const tc = TYPE_CONTENT[data.hdType] ?? TYPE_CONTENT['Generator']!;

  const ac = forAuthority(AUTHORITY_CONTENT, data.hdAuthority);

  // Determine if experiment focuses on Authority or Strategy
  // Strip leading 'The ' from title to prevent 'The The Yes/No Reset'
  const resetTitle = ac.reset.title.replace(/^The /, '');
  const experimentTitle = `The ${resetTitle} — Seven Days`;
  const premise = ac.reset.instruction + ' Repeat this practice once daily for seven days. Notice what changes.';

  // Daily observation question (from strategy practice)
  const dailyQuestion = `At the end of each day: did I act from ${data.hdAuthority} Authority — or from what I thought I should do?`;

  return (
    <Page size="LETTER" style={S.page}>
      <TechnicalLines />

      <View style={S.amberLine} />

      <View style={S.content}>
        <Text style={S.sectionTag}>Section III — The Vehicle</Text>
        <View style={S.headingRow}>
          <Text style={S.headingPrefix}>Vehicle</Text>
          <Text style={[S.headingPrefix, { opacity: 0.3 }]}>·</Text>
          <Text style={S.heading}>Field Practice</Text>
        </View>
        <Text style={S.subheading}>
          One experiment. One question. Seven days. The field teaches what pages cannot.
        </Text>
        <View style={S.headingRule} />

        {/* Experiment banner */}
        <View style={S.banner}>
          <Text style={S.bannerLabel}>{data.hdType} · {data.hdAuthority} Authority</Text>
          <Text style={S.bannerTitle}>{experimentTitle}</Text>
        </View>

        {/* Premise */}
        <Text style={S.premise}>{premise}</Text>

        {/* Daily observation question */}
        <Text style={S.observeLabel}>Daily Observation Question</Text>
        <View style={S.observeBlock}>
          <Text style={S.observeText}>{dailyQuestion}</Text>
        </View>

        {/* Seven-day tracker */}
        <Text style={S.trackerLabel}>Seven-Day Tracker — Note One Word Per Day</Text>
        <View style={S.trackerGrid}>
          {DAYS.map((day) => (
            <View key={day} style={S.trackerDay}>
              <Text style={S.trackerDayNum}>{day}</Text>
              {[0, 1, 2].map((line) => <View key={line} style={S.trackerDayLine} />)}
            </View>
          ))}
        </View>
      </View>

      {/* Amber footer band */}
      <View style={S.amberFooterBand}>
        <Text style={S.amberFooterLeft}>The Vehicle · Section III Complete</Text>
        <Text style={S.amberFooterRight}>
          Continue to The Road, Section IV
        </Text>
      </View>
    </Page>
  );
}
