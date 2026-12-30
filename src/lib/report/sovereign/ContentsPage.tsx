/**
 * What's Inside — the contents page of the bound Sovereign Report, right after the cover.
 *
 * Lists every section of both books and the closing pages, each line linked to where that section starts (and the
 * same sections appear in a PDF viewer's bookmarks sidebar). No page numbers: a page that runs long moves every page
 * after it, so the reports name sections instead of numbering them.
 */

import React from 'react';
import { Page, View, Text, Link, StyleSheet } from '@react-pdf/renderer';
import { TechnicalLines } from '../shared/PageComponents';
import { SOVEREIGN_FOOTER } from '../shared/edition';
import { SECTION, type SectionKey } from '../shared/sections';
import { C, F, PAGE } from '../tokens';

const GOLD_INK = '#9A7A2A';

const S = StyleSheet.create({
  page: { paddingBottom: PAGE.marginV, backgroundColor: '#F5F5F3', padding: 0, fontFamily: F.sans },
  topRule: { position: 'absolute', top: 18.75, left: PAGE.marginH, flexDirection: 'row', width: 96, height: 2.5 },
  seg: { flex: 1, height: 2 },
  content: { flex: 1, paddingHorizontal: PAGE.marginH, paddingTop: 40 },
  tag: { fontFamily: F.sans, fontSize: 8.5, fontWeight: 500, letterSpacing: 2.5, color: C.parchmentFaint, textTransform: 'uppercase', marginBottom: 8 },
  heading: { fontFamily: F.display, fontSize: 24, color: C.base, lineHeight: 1.15, marginBottom: 8 },
  sub: { fontFamily: F.sans, fontSize: 10.5, fontWeight: 300, color: C.parchmentFaint, lineHeight: 1.5, marginBottom: 18, maxWidth: 420 },
  rule: { width: PAGE.contentWidth, height: 0.5, backgroundColor: C.base, opacity: 0.1, marginBottom: 14 },
  book: { fontFamily: F.sans, fontSize: 7.5, fontWeight: 500, letterSpacing: 2.2, color: GOLD_INK, textTransform: 'uppercase', marginTop: 12, marginBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'baseline', paddingVertical: 6, borderBottomWidth: 0.5, borderBottomColor: 'rgba(13,13,14,0.08)', textDecoration: 'none' },
  dot: { width: 5, height: 5, borderRadius: 2.5, marginRight: 10, marginBottom: 1 },
  label: { width: 64, fontFamily: F.sans, fontSize: 7.5, fontWeight: 500, letterSpacing: 1.2, color: C.parchmentFaint, textTransform: 'uppercase' },
  title: { width: 210, fontFamily: F.display, fontSize: 13, color: C.base },
  what: { flex: 1, fontFamily: F.sans, fontSize: 9, fontWeight: 300, color: C.parchmentFaint, lineHeight: 1.4 },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: PAGE.marginH, paddingBottom: 38, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  footerText: { fontFamily: F.sans, fontSize: 7, letterSpacing: 1.2, color: C.parchmentFaint, textTransform: 'uppercase' },
  pageNum: { fontFamily: F.sans, fontSize: 7, color: C.parchmentFaint },
});

type Entry = { key: SectionKey; label: string; title: string; what: string; dot?: string };

const BOOK_ONE: Entry[] = [
  { key: 'arrival', label: 'Section I', title: 'Arrival', what: 'A note to you, and how to read this guide.' },
  { key: 'coordinates', label: 'Section II', title: 'Your Coordinates', what: 'Your dashboard, map and current season.' },
  { key: 'vehicle', label: 'Section III', title: 'The Vehicle', what: 'Human Design: how you are built to decide.', dot: C.amber },
  { key: 'road', label: 'Section IV', title: 'The Road', what: 'Numerology: the arc you are walking.', dot: C.emerald },
  { key: 'stoplight', label: 'Section V', title: 'The Stoplight', what: 'Astrology: the conditions around you.', dot: C.crimson },
  { key: 'sos', label: 'Section VI', title: 'The Sovereign Operating System', what: 'All three lenses, put to work.' },
];
const BOOK_TWO: Entry[] = [
  { key: 'bookTwo', label: 'Opening', title: 'Beneath', what: 'Where the second book begins.' },
  { key: 'vehicleDeep', label: 'Section I', title: 'The Vehicle, Deepened', what: 'Your gates, channels, circuitry and Cross.', dot: C.amber },
  { key: 'roadDeep', label: 'Section II', title: 'The Road, Deepened', what: 'Your name’s numbers, Pinnacles and Challenges.', dot: C.emerald },
  { key: 'stoplightDeep', label: 'Section III', title: 'The Stoplight, Deepened', what: 'Every planet, and the transits you are in now.', dot: C.crimson },
  { key: 'integration', label: 'Section IV', title: 'The Integration', what: 'Which lens gets the final say.' },
];
const TO_KEEP: Entry[] = [
  { key: 'navigationCard', label: 'Card', title: 'Your Navigation Card', what: 'The one page to keep near your decisions.' },
  { key: 'leaveKeep', label: 'Reflection', title: 'Leave and Keep', what: 'Two pages to write on.' },
  { key: 'dataNotes', label: 'Notes', title: 'Data, Scope & Reference Notes', what: 'How your charts were calculated.' },
  { key: 'closingLetter', label: 'Letter', title: 'A Closing Letter', what: 'The last word.' },
];

function Row({ e }: { e: Entry }) {
  return (
    <Link src={`#${SECTION[e.key].id}`} style={S.row}>
      <View style={[S.dot, { backgroundColor: e.dot ?? 'transparent' }]} />
      <Text style={S.label}>{e.label}</Text>
      <Text style={S.title}>{e.title}</Text>
      <Text style={S.what}>{e.what}</Text>
    </Link>
  );
}

export default function ContentsPage() {
  return (
    <Page size="LETTER" style={S.page} bookmark="What's Inside">
      <TechnicalLines />
      <View style={S.topRule}>
        <View style={[S.seg, { backgroundColor: C.amber }]} />
        <View style={[S.seg, { backgroundColor: C.emerald }]} />
        <View style={[S.seg, { backgroundColor: C.crimson }]} />
      </View>

      <View style={S.content}>
        <Text style={S.tag}>The Sovereign Report</Text>
        <Text style={S.heading}>What&rsquo;s Inside</Text>
        <Text style={S.sub}>Two books and the pages to keep. Tap any line to go straight to it.</Text>
        <View style={S.rule} />

        <Text style={S.book}>Book One · The Map</Text>
        {BOOK_ONE.map((e) => <Row key={e.key} e={e} />)}

        <Text style={S.book}>Book Two · Beneath</Text>
        {BOOK_TWO.map((e) => <Row key={e.key} e={e} />)}

        <Text style={S.book}>To Keep</Text>
        {TO_KEEP.map((e) => <Row key={e.key} e={e} />)}
      </View>

      <View style={S.footer} fixed>
        <Text style={S.footerText}>{SOVEREIGN_FOOTER}</Text>
        <Text style={S.pageNum} render={({ pageNumber }) => pageNumber} />
      </View>
    </Page>
  );
}
