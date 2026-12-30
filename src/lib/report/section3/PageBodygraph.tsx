/**
 * Your Bodygraph — the Base Report's own drawing of the reader's design, straight after the section opener.
 *
 * Centers and complete channels only. The numbered Gates are read in the Advanced Report, and drawn there.
 */
import React from 'react';
import { Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import { ChartPlate, TechnicalLines } from '../shared/PageComponents';
import { BodygraphDrawing } from '../shared/BodygraphDrawing';
import { EditionText, SOVEREIGN_FOOTER } from '../shared/edition';
import { ALL_CENTERS, CENTER_DISPLAY_NAME } from './hd-content';
import { C, F, PAGE } from '../tokens';
import type { ReportData } from '../tokens';

const S = StyleSheet.create({
  page: { paddingBottom: PAGE.marginV, backgroundColor: '#F5F5F3', fontFamily: F.sans },
  amberLine: { position: 'absolute', top: 18.75, left: PAGE.marginH, width: 44, height: 2.5, backgroundColor: C.amber },
  content: { flex: 1, paddingHorizontal: PAGE.marginH, paddingTop: 40 },
  tag: { fontFamily: F.sans, fontSize: 8.5, fontWeight: 500, letterSpacing: 2.5, color: C.parchmentFaint, textTransform: 'uppercase', marginBottom: 8 },
  heading: { fontFamily: F.display, fontSize: 22, fontWeight: 400, color: C.base, lineHeight: 1.15, marginBottom: 8 },
  sub: { fontFamily: F.sans, fontSize: 10.5, fontWeight: 300, color: C.parchmentFaint, lineHeight: 1.5, marginBottom: 18, maxWidth: 450 },
  row: { flexDirection: 'row', gap: 26 },
  side: { flex: 1, paddingTop: 2 },
  label: { fontFamily: F.sans, fontSize: 8.5, fontWeight: 500, color: C.amberDim, marginBottom: 2 },
  value: { fontFamily: F.display, fontSize: 14, color: C.base, lineHeight: 1.25, marginBottom: 13 },
  list: { fontFamily: F.sans, fontSize: 10.5, fontWeight: 400, color: C.base, lineHeight: 1.5 },
  small: { fontFamily: F.sans, fontSize: 9, fontWeight: 300, color: C.base, opacity: 0.8, lineHeight: 1.5, marginBottom: 13 },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: PAGE.marginH, paddingBottom: 38, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  footerText: { fontFamily: F.sans, fontSize: 7, letterSpacing: 1.2, color: C.parchmentFaint, textTransform: 'uppercase' },
  pageNum: { fontFamily: F.sans, fontSize: 7, color: C.parchmentFaint },
});

interface Props {
  data: Pick<ReportData, 'hdType' | 'hdAuthority' | 'hdProfile' | 'hdDefinedCenters' | 'hdActiveGates' | 'risingSign'>;
}

export default function PageBodygraph({ data }: Props) {
  const name = (c: string) => CENTER_DISPLAY_NAME[c] ?? c;
  const open = ALL_CENTERS.filter((c) => !data.hdDefinedCenters.includes(c));
  return (
    <Page size="LETTER" style={S.page}>
      <TechnicalLines />
      <View style={S.amberLine} />
      <View style={S.content}>
        <Text style={S.tag}>Section III — The Vehicle</Text>
        <Text style={S.heading}>Your Bodygraph</Text>
        <Text style={S.sub}>
          The map of your energy, drawn from the moment you were born. The pages that follow read the parts of it you use
          every day.
        </Text>

        <View style={S.row}>
          <ChartPlate padding={16}><BodygraphDrawing data={data} width={282} /></ChartPlate>
          <View style={S.side}>
            <Text style={S.label}>Type</Text>
            <Text style={S.value}>{data.hdType}</Text>
            <Text style={S.label}>Authority</Text>
            <Text style={S.value}>{data.hdAuthority}</Text>
            <Text style={S.label}>Profile</Text>
            <Text style={S.value}>{data.hdProfile}</Text>

            <Text style={S.label}>Filled: always on</Text>
            <Text style={S.list}>{data.hdDefinedCenters.length ? data.hdDefinedCenters.map(name).join(', ') : 'None. You are a Reflector.'}</Text>
            <Text style={S.small}>{data.hdDefinedCenters.length ? 'These Centers work the same way every day.' : 'You take in the room, and reflect it back.'}</Text>

            <Text style={S.label}>Outlined: open</Text>
            <Text style={S.list}>{open.length ? open.map(name).join(', ') : 'None. All nine are defined.'}</Text>
            <Text style={S.small}>Here you take in what is around you, and feel it louder.</Text>

            <Text style={S.label}>Amber lines</Text>
            <Text style={S.small}>
              {data.hdDefinedCenters.length ? (
                <>The channels that join your filled Centers. <EditionText standalone="Each one is read in the Advanced Report." sovereign="Each one is read in Book Two." /></>
              ) : 'None, because no channel is complete in your chart. That is what makes you a Reflector.'}
            </Text>
          </View>
        </View>
        {data.risingSign === '—' && (
          <Text style={[S.small, { marginTop: 12 }]}>
            No birth time was given, so this was drawn from noon. It could change with the real time.
          </Text>
        )}
      </View>
      <View style={S.footer} fixed>
        <Text style={S.footerText}><EditionText standalone="The Base Report" sovereign={SOVEREIGN_FOOTER} /></Text>
        <Text style={S.pageNum} render={({ pageNumber }) => pageNumber} />
      </View>
    </Page>
  );
}
