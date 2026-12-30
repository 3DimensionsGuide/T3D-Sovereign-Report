/**
 * Your Channels — every complete channel in the reader's chart, named and explained.
 *
 * The words are the T3D notebook's (src/lib/app/channelReadings.ts), the same ones the app uses. A Reflector has no
 * complete channel, so the page is left out and Circuitry says why.
 */
import React from 'react';
import { Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import { CHANNEL_READINGS, channelKey } from '../../../app/channelReadings';
import { TechnicalLines } from '../../shared/PageComponents';
import { litGates } from '../../shared/BodygraphDrawing';
import { EditionText, SOVEREIGN_FOOTER } from '../../shared/edition';
import { CENTER_DISPLAY_NAME } from '../../section3/hd-content';
import { findChannelCircuit, GATE_KEYNOTES } from '../../section3/gate-content';
import { C, F, PAGE } from '../../tokens';
import type { ReportData } from '../../tokens';

export const S = StyleSheet.create({
  // The top room is on the page itself, so a second sheet also starts below the gold frame.
  page: { paddingTop: 40, paddingBottom: PAGE.marginV + 14, backgroundColor: '#F5F5F3', fontFamily: F.sans },
  amberLine: { position: 'absolute', top: 18.75, left: PAGE.marginH, width: 44, height: 2.5, backgroundColor: C.amber },
  content: { paddingHorizontal: PAGE.marginH },
  tag: { fontFamily: F.sans, fontSize: 8.5, fontWeight: 500, letterSpacing: 2.5, color: C.parchmentFaint, textTransform: 'uppercase', marginBottom: 8 },
  heading: { fontFamily: F.display, fontSize: 22, fontWeight: 400, color: C.base, lineHeight: 1.15, marginBottom: 10 },
  sub: { fontFamily: F.sans, fontSize: 10.5, fontWeight: 300, color: C.parchmentFaint, lineHeight: 1.5, marginBottom: 14, maxWidth: 460 },
  card: { flexDirection: 'row', gap: 18, paddingVertical: 13, borderTopWidth: 0.5, borderTopColor: 'rgba(13,13,14,0.18)' },
  gates: { width: 78, fontFamily: F.display, fontSize: 21, color: C.amberDim, lineHeight: 1.15 },
  name: { fontFamily: F.display, fontSize: 15, color: C.base, lineHeight: 1.2 },
  meta: { fontFamily: F.sans, fontSize: 9, color: C.parchmentFaint, marginTop: 2, marginBottom: 6, lineHeight: 1.4 },
  text: { fontFamily: F.sans, fontSize: 10.5, fontWeight: 300, color: C.base, lineHeight: 1.5 },
  lead: { fontWeight: 500 },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: PAGE.marginH, paddingBottom: 38, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  footerText: { fontFamily: F.sans, fontSize: 7, letterSpacing: 1.2, color: C.parchmentFaint, textTransform: 'uppercase' },
  pageNum: { fontFamily: F.sans, fontSize: 7, color: C.parchmentFaint },
});

type Data = Pick<ReportData, 'hdChannels' | 'hdActiveGates'>;

export const hasChannels = (data: Pick<ReportData, 'hdChannels'>): boolean => data.hdChannels.length > 0;

/** "This channel carries creative leadership…" as a sentence about the reader. */
const own = (theme: string): string => theme.replace(/^This channel carries /, 'You carry ').replace(/^This channel connects /, 'You connect ');
const tips = (shadow: string): string => shadow.replace(/^It tips over (into )?/, '');

function whichSide(gates: number[], lit: ReturnType<typeof litGates>): string {
  const c = gates.some((g) => lit.get(g)?.conscious);
  const u = gates.some((g) => lit.get(g)?.unconscious);
  return c && u ? 'part conscious, part unconscious' : u ? 'unconscious' : 'conscious';
}

export default function Page02cChannels({ data }: { data: Data }) {
  const lit = litGates(data.hdActiveGates);
  const many = data.hdChannels.length !== 1;
  return (
    <Page size="LETTER" style={S.page}>
      <TechnicalLines />
      <View style={S.amberLine} />
      <View style={S.content}>
        {/* `fixed`: a second sheet carries the same title. */}
        <View fixed>
          <Text style={S.tag}><EditionText standalone="Advanced Sovereign Report · The Vehicle" sovereign="Book Two · The Vehicle" /></Text>
          <Text style={S.heading}>{many ? 'Your Channels' : 'Your Channel'}</Text>
        </View>
        <Text style={S.sub}>
          {many
            ? `You have ${data.hdChannels.length} complete channels. When both Gates of a channel are active, the two Centers they join are switched on for good, and you have this to draw on every day.`
            : 'You have one complete channel. When both Gates of a channel are active, the two Centers they join are switched on for good, and you have this to draw on every day.'}
        </Text>
        {data.hdChannels.map((ch) => {
          const [a, b] = ch.gates as [number, number];
          const read = CHANNEL_READINGS[channelKey(a, b)];
          const circuit = findChannelCircuit(a, b);
          const center = (g: number) => CENTER_DISPLAY_NAME[GATE_KEYNOTES[g]?.center ?? ''] ?? '';
          return (
            <View key={channelKey(a, b)} style={S.card} wrap={false}>
              <Text style={S.gates}>{`${a}–${b}`}</Text>
              <View style={{ flex: 1 }}>
                <Text style={S.name}>{circuit?.name ?? ch.name}</Text>
                <Text style={S.meta}>
                  {`${center(a)} to ${center(b)}. ${circuit ? (circuit.group === 'Integration' ? 'Integration' : `${circuit.group} circuit`) : ''}, ${whichSide([a, b], lit)}.`}
                </Text>
                {read ? (
                  <>
                    <Text style={S.text}>{own(read.theme)}</Text>
                    <Text style={[S.text, { marginTop: 4 }]}><Text style={S.lead}>Off balance: </Text>{tips(read.shadow)}</Text>
                    <Text style={[S.text, { marginTop: 4 }]}><Text style={S.lead}>Try this: </Text>{read.guidance}</Text>
                  </>
                ) : null}
              </View>
            </View>
          );
        })}
      </View>
      <View style={S.footer} fixed>
        <Text style={S.footerText}><EditionText standalone="T3D Advanced Sovereign Report" sovereign={SOVEREIGN_FOOTER} /></Text>
        <Text style={S.pageNum} render={({ pageNumber }) => pageNumber} />
      </View>
    </Page>
  );
}
