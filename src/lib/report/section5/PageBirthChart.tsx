/**
 * Your Birth Chart — the wheel, and every planet's place in it, straight after the Stoplight's section opener.
 */
import React from 'react';
import { Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import { Wheel } from '../../sample/SampleChartPages';
import { BODY_GLYPHS, describeLongitude, formatPlacement } from '../../sample/natalWheel';
import { ChartPlate, TechnicalLines } from '../shared/PageComponents';
import { EditionText, SOVEREIGN_FOOTER } from '../shared/edition';
import { C, F, PAGE } from '../tokens';
import type { ReportData } from '../tokens';

const S = StyleSheet.create({
  page: { paddingBottom: PAGE.marginV, backgroundColor: '#F5F5F3', fontFamily: F.sans },
  line: { position: 'absolute', top: 18.75, left: PAGE.marginH, width: 44, height: 2.5, backgroundColor: C.crimson },
  content: { flex: 1, paddingHorizontal: PAGE.marginH, paddingTop: 38 },
  tag: { fontFamily: F.sans, fontSize: 8.5, fontWeight: 500, letterSpacing: 2.5, color: C.parchmentFaint, textTransform: 'uppercase', marginBottom: 8 },
  heading: { fontFamily: F.display, fontSize: 22, fontWeight: 400, color: C.base, lineHeight: 1.15, marginBottom: 6 },
  sub: { fontFamily: F.sans, fontSize: 10.5, fontWeight: 300, color: C.parchmentFaint, lineHeight: 1.5, marginBottom: 14, maxWidth: 450 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 3.1, borderBottomWidth: 0.5, borderBottomColor: 'rgba(13,13,14,0.1)' },
  sym: { width: 20, fontFamily: 'T3D Astro Symbols', fontSize: 11, color: C.crimson },
  ac: { width: 20, fontFamily: F.sans, fontSize: 8.5, fontWeight: 500, color: C.crimson },
  body: { width: 74, fontFamily: F.sans, fontSize: 9.5, fontWeight: 500, color: C.base },
  place: { width: 112, fontFamily: F.sans, fontSize: 9.5, color: C.base },
  house: { width: 66, fontFamily: F.sans, fontSize: 9.5, color: C.base, opacity: 0.75 },
  about: { flex: 1, fontFamily: F.sans, fontSize: 9.5, fontWeight: 300, color: C.base },
  key: { fontFamily: F.sans, fontSize: 8.5, fontWeight: 300, color: C.parchmentFaint, lineHeight: 1.5, marginTop: 8 },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: PAGE.marginH, paddingBottom: 38, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  footerText: { fontFamily: F.sans, fontSize: 7, letterSpacing: 1.2, color: C.parchmentFaint, textTransform: 'uppercase' },
  pageNum: { fontFamily: F.sans, fontSize: 7, color: C.parchmentFaint },
});

/** What each body speaks for, in the same words the Advanced Report uses. */
const ABOUT: Record<string, string> = {
  sun: 'Who you are at the core', moon: 'What you need to feel safe', mercury: 'How you think and speak',
  venus: 'What you love and value', mars: 'How you act and pursue', jupiter: 'Where you grow',
  saturn: 'Where you are tested, and earn mastery', uranus: 'Where you break the pattern', neptune: 'Where you dream, and blur',
  pluto: 'Where you change completely', northNode: 'The direction you grow toward',
};
const ORDINAL = ['', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th'];

export default function PageBirthChart({ data }: { data: Pick<ReportData, 'wheel'> }) {
  const wheel = data.wheel;
  // No usable planet positions: the page is left out rather than printed empty.
  if (!wheel) return null;
  const timed = wheel.ascLongitude !== null;
  return (
    <Page size="LETTER" style={S.page}>
      <TechnicalLines />
      <View style={S.line} />
      <View style={S.content}>
        <Text style={S.tag}>Section V — The Stoplight</Text>
        <Text style={S.heading}>Your Birth Chart</Text>
        <Text style={S.sub}>
          Where the Sun, Moon and planets stood when you were born, in the Tropical zodiac. The pages that follow read the
          ones that shape your days most.
        </Text>

        <ChartPlate padding={12}><Wheel model={wheel} theme="dark" size={timed ? 296 : 306} timeNote={false} /></ChartPlate>

        <View style={{ marginTop: 10 }}>
          {timed && (
            <View style={S.row}>
              <Text style={S.ac}>AC</Text>
              <Text style={S.body}>Rising</Text>
              <Text style={S.place}>{formatPlacement(describeLongitude(wheel.ascLongitude!))}</Text>
              <Text style={S.house}>1st house</Text>
              <Text style={S.about}>How you meet the world</Text>
            </View>
          )}
          {wheel.bodies.map((b) => (
            <View key={b.key} style={S.row}>
              <Text style={S.sym}>{BODY_GLYPHS[b.key]}</Text>
              <Text style={S.body}>{b.name}</Text>
              <Text style={S.place}>{formatPlacement(b)}</Text>
              <Text style={S.house}>{b.house !== null ? `${ORDINAL[b.house]} house` : ''}</Text>
              <Text style={S.about}>{`${ABOUT[b.key] ?? ''}${b.retrograde ? ' · retrograde' : ''}`}</Text>
            </View>
          ))}
        </View>
        <Text style={S.key}>
          Lines inside the wheel join planets that speak to each other. Red: tension. Dashed green: ease.
          {timed ? ' Numbers mark the twelve houses.' : ' No birth time was given, so the Rising sign and houses are left out, and the Moon could be a few degrees off.'}
        </Text>
        {/* The wheel's own symbols only print when ordinary text on the page uses their font; the table above does. */}
      </View>
      <View style={S.footer} fixed>
        <Text style={S.footerText}><EditionText standalone="The Base Report" sovereign={SOVEREIGN_FOOTER} /></Text>
        <Text style={S.pageNum} render={({ pageNumber }) => pageNumber} />
      </View>
    </Page>
  );
}
