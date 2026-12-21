/**
 * Book Two · Beneath — the bridge page of the bound Sovereign Report.
 *
 * Sits between the Base Report's pages (Book One) and the Advanced Report's pages (Book Two). Dark, like the section
 * openers, with the royal purple of the cover and the Triad seal as its mark: it introduces all three lenses at once.
 * Copy chosen by Tyler (option B), Dec 20, 2026.
 */

import React from 'react';
import { Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import { TechnicalLines, TriadSeal } from '../shared/PageComponents';
import { SOVEREIGN_FOOTER } from '../shared/edition';
import { C, F, PAGE } from '../tokens';
import { SECTION } from '../shared/sections';

const S = StyleSheet.create({
  page: { backgroundColor: C.base, padding: 0, fontFamily: F.sans },
  triLine: { position: 'absolute', top: 18.75, left: PAGE.marginH, flexDirection: 'row', width: 96, height: 2.5 },
  triSeg: { flex: 1, height: 2 },
  mark: { position: 'absolute', top: 92, left: 0, right: 0, alignItems: 'center' },
  content: { flex: 1, paddingHorizontal: PAGE.marginH, justifyContent: 'flex-end', paddingBottom: 118 },
  bookNum: { fontFamily: F.sans, fontSize: 8.5, fontWeight: 500, letterSpacing: 3, color: '#D4AF37', textTransform: 'uppercase', marginBottom: 20, opacity: 0.8 },
  title: { fontFamily: F.display, fontSize: 32, fontWeight: 700, color: C.parchment, lineHeight: 1.0, letterSpacing: -0.5, marginBottom: 4 },
  subtitle: { fontFamily: F.display, fontSize: 28, fontWeight: 400, fontStyle: 'italic', color: '#D4AF37', lineHeight: 1.1, marginBottom: 36 },
  rule: { width: 280, height: 0.5, backgroundColor: C.parchment, opacity: 0.15, marginBottom: 32 },
  lead: { fontFamily: F.display, fontSize: 17, fontStyle: 'italic', color: C.parchment, lineHeight: 1.45, maxWidth: 400, marginBottom: 18, opacity: 0.92 },
  body: { fontFamily: F.sans, fontSize: 10.5, fontWeight: 300, color: C.parchment, lineHeight: 1.6, maxWidth: 400, marginBottom: 12, opacity: 0.82 },
  bottom: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: PAGE.marginH, paddingBottom: 36, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  footerText: { fontFamily: F.sans, fontSize: 8.5, fontWeight: 500, letterSpacing: 2, color: C.parchmentFaint, textTransform: 'uppercase', opacity: 0.45 },
  pageNum: { fontFamily: F.sans, fontSize: 8.5, color: C.parchmentFaint, opacity: 0.45 },
});

export default function BookTwoBridge() {
  return (
    <Page size="LETTER" style={S.page} id={SECTION.bookTwo.id} bookmark={SECTION.bookTwo.bookmark}>
      <TechnicalLines variant="dark" />
      <View style={S.triLine}>
        <View style={[S.triSeg, { backgroundColor: C.amber }]} />
        <View style={[S.triSeg, { backgroundColor: C.emerald }]} />
        <View style={[S.triSeg, { backgroundColor: C.crimson }]} />
      </View>
      <View style={S.mark}><TriadSeal size={190} /></View>

      <View style={S.content}>
        <Text style={S.bookNum}>The Sovereign Report · Book Two</Text>
        <Text style={S.title}>Book Two</Text>
        <Text style={S.subtitle}>Beneath</Text>
        <View style={S.rule} />
        <Text style={S.lead}>The first book named your three lenses. This one opens them up.</Text>
        <Text style={S.body}>
          You will meet the same Vehicle, Road and Stoplight again, this time from the inside: the mechanics that make your Type what it is, the numbers hidden in your name, and the slower planets turning under your days.
        </Text>
        <Text style={S.body}>Nothing here overrules what you have already read. It goes deeper into it.</Text>
      </View>

      <View style={S.bottom} fixed>
        <Text style={S.footerText}>{SOVEREIGN_FOOTER}</Text>
        <Text style={S.pageNum} render={({ pageNumber }) => pageNumber} />
      </View>
    </Page>
  );
}
