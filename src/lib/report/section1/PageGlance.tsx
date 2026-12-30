/**
 * The reader's own results, on page 3 of every report. It replaces the "At A Glance" page that used to wait behind
 * five pages of instructions.
 */

import React from 'react';
import { Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import { LENS_ON_DARK, TechnicalLines } from '../shared/PageComponents';
import { EditionText, SOVEREIGN_FOOTER } from '../shared/edition';
import { glance } from '../shared/glance';
import { SECTION } from '../shared/sections';
import { C, F, PAGE } from '../tokens';
import type { ReportData } from '../tokens';

const S = StyleSheet.create({
  page: { backgroundColor: C.base, padding: 0, fontFamily: F.sans },
  top: { position: 'absolute', top: 50, left: PAGE.marginH, right: PAGE.marginH },
  heading: { fontFamily: F.display, fontSize: 26, color: C.parchment, lineHeight: 1.15 },
  sub: { fontFamily: F.sans, fontSize: 10.5, color: C.parchmentDim, lineHeight: 1.5, marginTop: 5 },
  // Each column stands under its own piece of glass, so it is a little wider than the usual text column.
  columns: { position: 'absolute', top: 372, left: 58, right: 58, flexDirection: 'row', gap: 20 },
  column: { flex: 1 },
  lens: { fontFamily: F.sans, fontSize: 10.5, fontWeight: 500, textAlign: 'center' },
  asks: { fontFamily: F.sans, fontSize: 9, color: C.parchmentDim, textAlign: 'center', marginTop: 3 },
  answer: { fontFamily: F.display, fontSize: 18, color: C.parchment, lineHeight: 1.2, textAlign: 'center' },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, paddingVertical: 7, borderTopWidth: 0.5, borderTopColor: 'rgba(245,245,243,0.16)' },
  key: { fontFamily: F.sans, fontSize: 9.5, color: C.parchmentDim, lineHeight: 1.35 },
  val: { flex: 1, fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.parchment, textAlign: 'right', lineHeight: 1.35 },
  close: { position: 'absolute', left: PAGE.marginH, right: PAGE.marginH, bottom: 68 },
  say: { fontFamily: F.display, fontSize: 12.5, fontStyle: 'italic', color: C.parchment, lineHeight: 1.5, textAlign: 'center' },
  note: { fontFamily: F.sans, fontSize: 9, color: C.parchmentDim, lineHeight: 1.5, textAlign: 'center', marginBottom: 12 },
  bottom: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: PAGE.marginH, paddingBottom: 36, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  footerText: { fontFamily: F.sans, fontSize: 7, letterSpacing: 1.2, color: C.parchmentDim, textTransform: 'uppercase' },
  pageNum: { fontFamily: F.sans, fontSize: 7, color: C.parchmentDim },
});

export default function PageGlance({ data, depth = 'base' }: { data: ReportData; depth?: 'base' | 'advanced' }) {
  const lenses = glance(data, depth);
  // A long answer takes two lines. The other two then leave the same room, so the tables start level.
  const two = lenses.some((l) => l.answer.length > 16);
  return (
    <Page size="LETTER" style={S.page} id={SECTION.glance.id} bookmark={SECTION.glance.bookmark}>
      <TechnicalLines variant="dark" art="trio" />
      <View style={S.top}>
        <Text style={S.heading}>{data.firstName}, at a Glance</Text>
        <Text style={S.sub}>What each of the three lenses found.</Text>
      </View>

      <View style={S.columns}>
        {lenses.map((l) => (
          <View key={l.lens} style={S.column}>
            <Text style={[S.lens, { color: LENS_ON_DARK[l.lens] }]}>{l.name}</Text>
            <Text style={S.asks}>{l.asks}</Text>
            <View style={{ height: two ? 74 : 52, justifyContent: 'center' }}>
              <Text style={S.answer}>{l.answer}</Text>
            </View>
            {l.rows.map(([key, val]) => (
              <View key={key} style={S.row}>
                <Text style={S.key}>{key}</Text>
                <Text style={S.val}>{val}</Text>
              </View>
            ))}
          </View>
        ))}
      </View>

      <View style={S.close}>
        {data.risingSign === '—' ? (
          <Text style={S.note}>
            No birth time was given, so this was worked out from noon. Your Type, Authority, Profile and Moon could change with the real time. Your Life Path does not depend on it.
          </Text>
        ) : null}
        <Text style={S.say}>
          When you have a choice to make, notice the Stoplight, place it on the Road,{'\n'}then let your Authority decide.
        </Text>
      </View>

      <View style={S.bottom}>
        <Text style={S.footerText}>
          <EditionText standalone={depth === 'advanced' ? 'T3D Advanced Report' : 'The Base Report'} sovereign={SOVEREIGN_FOOTER} />
        </Text>
        <Text style={S.pageNum} render={({ pageNumber }) => pageNumber} />
      </View>
    </Page>
  );
}
