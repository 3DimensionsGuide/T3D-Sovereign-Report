/**
 * Your Navigation Card: the page to keep near a decision, made the size of a phone screen so a screenshot of it reads like
 * any other screen. It also prints, in the middle of a sheet. What it says is in shared/navCard.ts.
 */

import React from 'react';
import { Image, Page, Polygon, Rect, StyleSheet, Svg, Text, View } from '@react-pdf/renderer';
import { C, F } from '../tokens';
import type { ReportData } from '../tokens';
import { GOLD, LENS_ON_DARK, NIGHT, TRIO_ART } from '../shared/PageComponents';
import { CARD, navigationCard } from '../shared/navCard';
import { SECTION } from '../shared/sections';

const PAD = 26;
const FAINT = '#B9B3A6';
const EDGE = 'rgba(244,239,228,0.16)';

const S = StyleSheet.create({
  page: { backgroundColor: NIGHT, fontFamily: F.sans, paddingHorizontal: PAD, paddingTop: 26 },
  name: { fontFamily: F.display, fontSize: 24, color: C.parchment, lineHeight: 1.15 },
  title: { fontSize: 11, color: FAINT, marginBottom: 3 },

  lens: { paddingVertical: 10, borderTopWidth: 0.6, borderTopColor: EDGE },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  lensName: { fontSize: 11, fontWeight: 500 },
  says: { fontSize: 11, color: C.parchment },
  answer: { fontFamily: F.display, fontSize: 18, color: C.parchment, lineHeight: 1.3 },
  facts: { flexDirection: 'row', gap: 8, marginTop: 5 },
  fact: { flex: 1 },
  key: { fontSize: 9.5, color: FAINT, marginBottom: 1 },
  val: { fontSize: 11, fontWeight: 500, color: C.parchment },
  sky: { flexDirection: 'row', gap: 8, marginTop: 5 },
  skyName: { width: 54, fontSize: 9.5, color: FAINT },
  skyHead: { flex: 1, fontSize: 9.5, color: FAINT },
  skyVal: { flex: 1, fontSize: 11, fontWeight: 500, color: C.parchment },

  decide: { backgroundColor: '#1B1A1D', borderRadius: 4, borderWidth: 0.6, borderColor: '#3A3833', padding: 14, marginTop: 4, gap: 8 },
  decideTitle: { fontFamily: F.display, fontSize: 14, color: C.parchment },
  step: { flexDirection: 'row', gap: 10 },
  num: { width: 10, fontSize: 11, fontWeight: 700 },
  stepName: { width: 88, fontSize: 11, fontWeight: 700 },
  stepSays: { flex: 1, fontSize: 11, color: C.parchment, lineHeight: 1.35 },
  then: { fontSize: 11, color: FAINT },

  watch: { marginTop: 12 },
  watchTitle: { fontSize: 11, fontWeight: 500, color: FAINT, marginBottom: 3 },
  watchText: { fontSize: 11, color: C.parchment, lineHeight: 1.4, marginBottom: 2 },
  footer: { position: 'absolute', left: PAD, right: PAD, bottom: 24, flexDirection: 'row', justifyContent: 'space-between' },
  footerText: { fontSize: 8, color: FAINT },
});

function Facts({ facts }: { facts: [string, string][] }) {
  return (
    <View style={S.facts}>
      {facts.map(([k, v]) => <View key={k} style={S.fact}><Text style={S.key}>{k}</Text><Text style={S.val}>{v}</Text></View>)}
    </View>
  );
}

export default function Page40NavigationCard({ data }: { data: ReportData }) {
  const card = navigationCard(data);
  const made = new Date(data.generatedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const full = `${data.firstName} ${data.lastName}`;
  const i = 12;
  const corners = [[i, i], [CARD.width - i, i], [i, CARD.height - i], [CARD.width - i, CARD.height - i]];
  return (
    <Page size={[CARD.width, CARD.height]} style={S.page} id={SECTION.navigationCard.id} bookmark={SECTION.navigationCard.bookmark}>
      <View fixed style={{ position: 'absolute', top: 0, left: 0, width: CARD.width, height: CARD.height }}>
        {/* The three pieces of glass from the results page, whole, because their light only fades to black at the picture's edges. */}
        <Image src={TRIO_ART} style={{ position: 'absolute', left: 0, top: 14, width: CARD.width, height: Math.round((CARD.width * 792) / 612) }} />
        <Svg viewBox={`0 0 ${CARD.width} ${CARD.height}`} width={CARD.width} height={CARD.height} style={{ position: 'absolute', top: 0, left: 0 }}>
          <Rect x={i} y={i} width={CARD.width - i * 2} height={CARD.height - i * 2} stroke={GOLD} strokeWidth={0.6} strokeOpacity={0.5} fill="none" />
          {corners.map(([x, y], k) => <Polygon key={k} points={`${x},${y! - 3} ${x! + 3},${y} ${x},${y! + 3} ${x! - 3},${y}`} fill={GOLD} fillOpacity={0.8} />)}
        </Svg>
      </View>

      <Text style={S.title}>Navigation Card</Text>
      <Text style={S.name}>{full.length <= 24 ? full : data.firstName}</Text>
      <View style={{ height: 176 }} />

      <View style={[S.lens, { borderTopWidth: 0 }]}>
        <View style={S.head}><Text style={[S.lensName, { color: LENS_ON_DARK.vehicle }]}>The Vehicle</Text><Text style={S.says}>{card.vehicle.says}</Text></View>
        <Text style={S.answer}>{card.vehicle.answer}</Text>
        <Facts facts={card.vehicle.facts} />
      </View>

      <View style={S.lens}>
        <View style={S.head}><Text style={[S.lensName, { color: LENS_ON_DARK.road }]}>The Road</Text><Text style={S.says}>{card.road.says}</Text></View>
        <Text style={S.answer}>{card.road.answer}</Text>
        <Facts facts={card.road.facts} />
      </View>

      <View style={S.lens}>
        <Text style={[S.lensName, { color: LENS_ON_DARK.stoplight }]}>The Stoplight</Text>
        <Text style={S.answer}>{card.stoplight.answer}</Text>
        <View style={S.sky}><Text style={S.skyName}> </Text>{card.stoplight.skies[0]!.facts.map(([k]) => <Text key={k} style={S.skyHead}>{k}</Text>)}</View>
        {card.stoplight.skies.map((sky) => (
          <View key={sky.name} style={[S.sky, { marginTop: 3, alignItems: 'baseline' }]}>
            <Text style={S.skyName}>{sky.name}</Text>
            {sky.facts.map(([k, v]) => <Text key={k} style={S.skyVal}>{v}</Text>)}
          </View>
        ))}
      </View>

      <View style={S.decide}>
        <Text style={S.decideTitle}>When you have a choice</Text>
        {card.decide.map((step, k) => (
          <View key={step.lens} style={S.step}>
            <Text style={[S.num, { color: LENS_ON_DARK[step.lens] }]}>{k + 1}</Text>
            <Text style={[S.stepName, { color: LENS_ON_DARK[step.lens] }]}>{step.name}</Text>
            <Text style={S.stepSays}>{step.says}</Text>
          </View>
        ))}
        <Text style={S.then}>Then act, wait, decline or gather more.</Text>
      </View>

      <View style={S.watch}>
        <Text style={S.watchTitle}>Watch for</Text>
        {card.watch.map((w) => <Text key={w} style={S.watchText}>{w}</Text>)}
      </View>

      <View style={S.footer} fixed>
        <Text style={S.footerText}>3dimensions.guide</Text>
        <Text style={S.footerText}>{made}</Text>
      </View>
    </Page>
  );
}
