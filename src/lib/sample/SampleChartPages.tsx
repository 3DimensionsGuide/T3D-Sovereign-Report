/**
 * The free sample: three chart pages, no written readings.
 *
 *   1. The Vehicle: the person's own Bodygraph.
 *   2. The Road: their four Pinnacles.
 *   3. The Stoplight: their birth-chart wheel and placements.
 *
 * Every page is a drawing of the person's own numbers with plain labels. Nothing on them refers to a
 * section of the paid reports, so nothing is left pointing at pages the reader does not have, and
 * nothing here states a price or a page count.
 */

import React from 'react';
import { Document, Page, View, Text, StyleSheet, Svg, Circle, Line, Polygon } from '@react-pdf/renderer';
import { TechnicalLines } from '../report/shared/PageComponents';
import { C, F, PAGE } from '../report/tokens';
import { ageOn, todayIso } from '../numerology/personalYear';
import type { ReportData } from '../report/tokens';
import { CENTER_DISPLAY_NAME } from '../report/section3/hd-content';
import { BodygraphDiagram, bodygraphModel } from '../report/advanced/vehicle/Page02Bodygraph';
import {
  SIGN_ABBR, pointAt, spreadLongitudes, type WheelModel,
} from './natalWheel';

const S = StyleSheet.create({
  page: { paddingTop: 0, paddingBottom: PAGE.marginV, backgroundColor: '#F5F5F3', fontFamily: F.sans },
  line: { width: PAGE.width, height: 1.5 },
  content: { flex: 1, paddingHorizontal: PAGE.marginH, paddingTop: 40 },
  tag: { fontFamily: F.sans, fontSize: 8.5, fontWeight: 500, letterSpacing: 2.5, color: C.parchmentFaint, textTransform: 'uppercase', marginBottom: 8 },
  heading: { fontFamily: F.display, fontSize: 24, fontWeight: 400, color: C.base, lineHeight: 1.15, marginBottom: 8 },
  sub: { fontFamily: F.sans, fontSize: 10.5, fontWeight: 300, color: C.parchmentFaint, lineHeight: 1.5, marginBottom: 18, maxWidth: 430 },
  rule: { width: PAGE.contentWidth, height: 0.5, backgroundColor: C.base, opacity: 0.1, marginBottom: 20 },
  footer: { position: 'absolute', left: PAGE.marginH, right: PAGE.marginH, bottom: 28, flexDirection: 'row', justifyContent: 'space-between' },
  footerText: { fontFamily: F.sans, fontSize: 7, color: C.parchmentFaint, letterSpacing: 0.6 },

  body: { flexDirection: 'row', gap: 24 },
  legendCol: { flex: 1, paddingTop: 4 },
  factLabel: { fontFamily: F.sans, fontSize: 7.5, fontWeight: 500, letterSpacing: 1.4, color: C.amberDim, textTransform: 'uppercase', marginTop: 12, marginBottom: 3 },
  factValue: { fontFamily: F.display, fontSize: 14, color: C.base, lineHeight: 1.25 },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  pillDefined: { fontFamily: F.sans, fontSize: 8, fontWeight: 500, color: '#FFFFFF', backgroundColor: C.amber, paddingVertical: 4, paddingHorizontal: 9, borderRadius: 2 },
  pillOpen: { fontFamily: F.sans, fontSize: 8, fontWeight: 400, color: C.base, borderWidth: 0.75, borderColor: C.amberDim, paddingVertical: 3.5, paddingHorizontal: 8.5, borderRadius: 2 },
  none: { fontFamily: F.sans, fontSize: 8.5, color: C.parchmentFaint },

  road: { flexDirection: 'row', gap: 10, marginTop: 6 },
  phase: { flex: 1, borderWidth: 0.75, borderColor: C.rule, backgroundColor: '#FFFFFF', paddingVertical: 26, paddingHorizontal: 10, alignItems: 'center' },
  phaseNow: { borderColor: C.emerald, borderWidth: 1.5, backgroundColor: C.emeraldLight },
  phaseState: { fontFamily: F.sans, fontSize: 7, fontWeight: 500, letterSpacing: 1.5, textTransform: 'uppercase', color: C.parchmentFaint, marginBottom: 8 },
  phaseNum: { fontFamily: F.display, fontSize: 46, color: C.base, lineHeight: 1.15, marginBottom: 4 },
  phaseAges: { fontFamily: F.sans, fontSize: 9, color: C.base, marginTop: 10 },
  badge: { marginTop: 10, backgroundColor: C.emerald, paddingVertical: 2.5, paddingHorizontal: 8, borderRadius: 2 },
  badgeText: { fontFamily: F.sans, fontSize: 7, fontWeight: 500, letterSpacing: 1.5, color: '#FFFFFF' },
  span: { marginTop: 34 },
  spanTitle: { fontFamily: F.sans, fontSize: 7.5, fontWeight: 500, letterSpacing: 1.4, color: C.emerald, textTransform: 'uppercase', marginBottom: 12 },
  spanBar: { flexDirection: 'row', height: 14, gap: 2 },
  spanTicks: { flexDirection: 'row', gap: 2, marginTop: 5 },
  spanTick: { fontFamily: F.sans, fontSize: 7.5, color: C.parchmentFaint },
  here: { position: 'absolute', top: -9, width: 0, height: 0 },
  hereLabel: { fontFamily: F.sans, fontSize: 7, fontWeight: 500, color: C.base, position: 'absolute', top: -20, left: -60, width: 120, textAlign: 'center' },
  hereLine: { position: 'absolute', top: -6, left: -0.75, width: 1.5, height: 26, backgroundColor: C.base },
  lifePath: { marginTop: 30, borderTopWidth: 0.5, borderTopColor: C.rule, paddingTop: 16, flexDirection: 'row', alignItems: 'center', gap: 16 },
  lifePathNum: { fontFamily: F.display, fontSize: 34, color: C.emerald, minWidth: 64 },
  lifePathLabel: { fontFamily: F.sans, fontSize: 8, fontWeight: 500, letterSpacing: 1.4, color: C.emerald, textTransform: 'uppercase', marginBottom: 3 },
  note: { fontFamily: F.sans, fontSize: 9, fontWeight: 300, color: C.parchmentFaint, lineHeight: 1.55, maxWidth: 440 },

  wheelBox: { alignItems: 'center', marginBottom: 14 },
  tableWrap: { flexDirection: 'row', gap: 24 },
  tableCol: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4.5, borderBottomWidth: 0.5, borderBottomColor: C.ruleFaint },
  cBody: { width: 62, fontFamily: F.sans, fontSize: 8.5, fontWeight: 500, color: C.base },
  cPlace: { flex: 1, fontFamily: F.sans, fontSize: 8.5, color: C.base },
  cRx: { width: 16, fontFamily: F.sans, fontSize: 8, fontWeight: 500, color: C.crimson },
  cHouse: { width: 28, fontFamily: F.sans, fontSize: 8, color: C.parchmentFaint, textAlign: 'right' },
  key: { fontFamily: F.sans, fontSize: 7.5, color: C.parchmentFaint, lineHeight: 1.7, textAlign: 'center', marginTop: 4 },
  closing: { marginTop: 18, borderTopWidth: 0.5, borderTopColor: C.rule, paddingTop: 12 },
});

function Frame(props: {
  accent: string; tag: string; title: string; sub: string; firstName: string; children: React.ReactNode;
}) {
  return (
    <Page size="LETTER" wrap={false} style={S.page}>
      <TechnicalLines />
      <View style={[S.line, { backgroundColor: props.accent }]} />
      <View style={S.content}>
        <Text style={S.tag}>{props.tag}</Text>
        <Text style={S.heading}>{props.title}</Text>
        <Text style={S.sub}>{props.sub}</Text>
        <View style={S.rule} />
        {props.children}
      </View>
      <View style={S.footer} fixed>
        <Text style={S.footerText}>T3D · free chart pages for {props.firstName}</Text>
        <Text style={S.footerText} render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
      </View>
    </Page>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View>
      <Text style={S.factLabel}>{label}</Text>
      <Text style={S.factValue}>{value}</Text>
    </View>
  );
}

function timeNote(status: string): string | null {
  if (status === 'exact') return null;
  const how = status === 'approximate' ? 'only approximate' : 'not known';
  return `Your birth time was ${how}, so the Ascendant and houses are left off the birth chart. Human Design can shift with the exact time, so read your Bodygraph as a close first draft.`;
}

// ─── Page 1: the Bodygraph ──────────────────────────────────────────────────

function BodygraphPage({ data }: { data: ReportData }) {
  const model = bodygraphModel(data);
  const note = timeNote(data.dataQuality?.birthTimeStatus ?? 'missing');
  return (
    <Frame
      accent={C.amber} firstName={data.firstName} tag="The Vehicle · Human Design" title="Your Bodygraph"
      sub="The nine Centers of your design. Filled Centers run the same way every day; open ones take in and amplify what is around you. The lines between them are the channels you carry."
    >
      <View style={S.body}>
        <BodygraphDiagram model={model} />
        <View style={S.legendCol}>
          <Fact label="Type" value={data.hdType} />
          <Fact label="Authority" value={data.hdAuthority} />
          <Fact label="Profile" value={data.hdProfile} />
          <Fact label="Strategy" value={data.hdStrategy} />

          <Text style={S.factLabel}>Defined Centers</Text>
          <View style={S.pillRow}>
            {data.hdDefinedCenters.length > 0
              ? data.hdDefinedCenters.map(c => <Text key={c} style={S.pillDefined}>{CENTER_DISPLAY_NAME[c] ?? c}</Text>)
              : <Text style={S.none}>None. A Reflector has every Center open.</Text>}
          </View>

          <Text style={S.factLabel}>Open Centers</Text>
          <View style={S.pillRow}>
            {model.openCenters.length > 0
              ? model.openCenters.map(c => <Text key={c} style={S.pillOpen}>{CENTER_DISPLAY_NAME[c] ?? c}</Text>)
              : <Text style={S.none}>None. All nine Centers are defined.</Text>}
          </View>
        </View>
      </View>
      {note && <Text style={[S.note, { marginTop: 22 }]}>{note}</Text>}
    </Frame>
  );
}

// ─── Page 2: the Pinnacles ──────────────────────────────────────────────────

function PinnaclesPage({ data }: { data: ReportData }) {
  const now = data.currentPinnacleIndex;
  const LAST_AGE = 90;
  const spans = data.pinnacles.map(p => ({
    from: p.startAge,
    weight: Math.max(1, (p.endAge === null ? LAST_AGE : p.endAge + 1) - p.startAge),
  }));
  const total = spans.reduce((t, sp) => t + sp.weight, 0);
  const age = Math.max(0, ageOn(data.birthDate, todayIso()));
  const here = Math.min(99, Math.max(1, (Math.min(age, LAST_AGE) / total) * 100));
  return (
    <Frame
      accent={C.emerald} firstName={data.firstName} tag="The Road · Numerology" title="Your Four Pinnacles"
      sub="Four phases of life, worked out from your birth date. The one marked NOW is the phase you are in today."
    >
      <View style={S.road}>
        {data.pinnacles.map((p, i) => (
          <View key={i} style={i === now ? [S.phase, S.phaseNow] : S.phase}>
            <Text style={S.phaseState}>{i < now ? 'Behind you' : i === now ? 'Current' : 'Ahead'}</Text>
            <Text style={S.phaseNum}>{p.number}</Text>
            <Text style={S.phaseAges}>{p.endAge === null ? `Age ${p.startAge} on` : `Ages ${p.startAge} to ${p.endAge}`}</Text>
            {i === now && <View style={S.badge}><Text style={S.badgeText}>NOW</Text></View>}
          </View>
        ))}
      </View>

      <View style={S.span}>
        <Text style={S.spanTitle}>Your life from birth to 90</Text>
        <View style={{ position: 'relative' }}>
          <View style={S.spanBar}>
            {spans.map((sp, i) => (
              <View key={i} style={{ flex: sp.weight, backgroundColor: i === now ? C.emerald : i < now ? C.rule : '#CFE8D8', borderRadius: 2 }} />
            ))}
          </View>
          <View style={[S.here, { left: `${here}%` }]}>
            <Text style={S.hereLabel}>You are here, age {age}</Text>
            <View style={S.hereLine} />
          </View>
        </View>
        <View style={S.spanTicks}>
          {spans.map((sp, i) => (
            <View key={i} style={{ flex: sp.weight }}><Text style={S.spanTick}>{sp.from}</Text></View>
          ))}
        </View>
      </View>

      <View style={S.lifePath}>
        <Text style={S.lifePathNum}>{data.lifePathDisplay}</Text>
        <View style={{ flex: 1 }}>
          <Text style={S.lifePathLabel}>Your Life Path number</Text>
          <Text style={S.note}>The number of the road itself, worked out from your full birth date. Your Pinnacles are the four stretches of it.</Text>
        </View>
      </View>
    </Frame>
  );
}

// ─── Page 3: the birth-chart wheel ──────────────────────────────────────────

const VB = 340;
const CX = VB / 2;
const R_OUT = 164;
const R_SIGN = 136;
const R_IN = 96;
const R_LABEL = 117;

const arcPoints = (r: number, from: number, to: number, edge: number): string => {
  const pts: string[] = [];
  for (let l = from; l <= to + 1e-9; l += 3) {
    const p = pointAt(CX, CX, r, l, edge);
    pts.push(`${p.x.toFixed(2)},${p.y.toFixed(2)}`);
  }
  return pts.join(' ');
};

// react-pdf's SVG text takes its styling as attributes; its types only know the HTML-like ones.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const svgText = (fontSize: number, fill: string, fontWeight = 500): any => ({ fontSize, fill, fontWeight, fontFamily: F.sans, textAnchor: 'middle' });

function Wheel({ model }: { model: WheelModel }) {
  const edge = model.leftEdge;
  const exact = model.ascLongitude !== null;

  const labels: { abbr: string; lon: number; isAsc: boolean }[] = model.bodies.map(b => ({ abbr: b.abbr, lon: b.longitude, isAsc: false }));
  if (model.ascLongitude !== null) labels.push({ abbr: 'AC', lon: model.ascLongitude, isAsc: true });
  const shown = spreadLongitudes(labels.map(l => l.lon), 8);

  return (
    <Svg viewBox={`0 0 ${VB} ${VB}`} width={380} height={380}>
      {/* Sign band: every other sign lightly shaded */}
      {SIGN_ABBR.map((_, k) => {
        if (k % 2 !== 0) return null;
        const a = edge + k * 30;
        const outer = arcPoints(R_OUT, a, a + 30, edge);
        const inner = arcPoints(R_SIGN, a, a + 30, edge).split(' ').reverse().join(' ');
        return <Polygon key={k} points={`${outer} ${inner}`} fill={C.ruleFaint} />;
      })}
      <Circle cx={CX} cy={CX} r={R_OUT} stroke={C.base} strokeWidth={0.8} fill="none" />
      <Circle cx={CX} cy={CX} r={R_SIGN} stroke={C.base} strokeWidth={0.5} fill="none" />
      <Circle cx={CX} cy={CX} r={R_IN} stroke={C.parchmentFaint} strokeWidth={0.5} fill="none" />

      {/* Sign boundaries, sign names, and (with an exact time) house lines and numbers */}
      {SIGN_ABBR.map((abbr, k) => {
        const start = edge + k * 30;
        const a = pointAt(CX, CX, R_SIGN, start, edge);
        const b = pointAt(CX, CX, R_OUT, start, edge);
        const h0 = pointAt(CX, CX, R_IN, start, edge);
        const name = pointAt(CX, CX, (R_OUT + R_SIGN) / 2, start + 15, edge);
        const num = pointAt(CX, CX, R_IN - 13, start + 15, edge);
        const midOrder = ((k % 12) + 1);
        return (
          <React.Fragment key={abbr}>
            <Line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={C.base} strokeWidth={0.5} />
            {exact && <Line x1={h0.x} y1={h0.y} x2={a.x} y2={a.y} stroke={C.parchmentFaint} strokeWidth={0.4} />}
            <Text x={name.x} y={name.y + 3} {...svgText(7.5, C.base)}>
              {SIGN_ABBR[Math.floor(((start % 360) + 360) % 360 / 30) % 12]}
            </Text>
            {exact && (
              <Text x={num.x} y={num.y + 3} {...svgText(7, C.parchmentFaint, 400)}>
                {midOrder}
              </Text>
            )}
          </React.Fragment>
        );
      })}

      {!exact && (
        <>
          <Text x={CX} y={CX - 2} {...svgText(7.5, C.parchmentFaint, 400)}>Birth time not exact:</Text>
          <Text x={CX} y={CX + 9} {...svgText(7.5, C.parchmentFaint, 400)}>no houses or Ascendant</Text>
        </>
      )}

      {/* Bodies: a tick at the true position, a short leader, and the label spread clear of its neighbours */}
      {labels.map((l, i) => {
        const t0 = pointAt(CX, CX, R_SIGN, l.lon, edge);
        const t1 = pointAt(CX, CX, R_SIGN - 7, l.lon, edge);
        const m = pointAt(CX, CX, R_LABEL + 9, shown[i]!, edge);
        const p = pointAt(CX, CX, R_LABEL, shown[i]!, edge);
        return (
          <React.Fragment key={l.abbr}>
            <Line x1={t0.x} y1={t0.y} x2={t1.x} y2={t1.y} stroke={C.crimson} strokeWidth={l.isAsc ? 1.6 : 1.1} />
            <Line x1={t1.x} y1={t1.y} x2={m.x} y2={m.y} stroke={C.crimson} strokeWidth={0.4} />
            <Text x={p.x} y={p.y + 3} {...svgText(8, l.isAsc ? C.crimson : C.base)}>
              {l.abbr}
            </Text>
          </React.Fragment>
        );
      })}
    </Svg>
  );
}

function WheelPage({ data, wheel }: { data: ReportData; wheel: WheelModel }) {
  const note = timeNote(data.dataQuality?.birthTimeStatus ?? 'missing');

  return (
    <Frame
      accent={C.crimson} firstName={data.firstName} tag="The Stoplight · Astrology" title="Your Birth Chart"
      sub="Where the Sun, Moon and planets stood in the sky at your birth, in the tropical zodiac, with Whole Sign houses. Each red tick marks the exact spot."
    >
      <View style={S.wheelBox}><Wheel model={wheel} /></View>
      <Text style={S.key}>
        {wheel.bodies.map(b => `${b.abbr} ${b.name}`).join('   ')}{wheel.ascLongitude !== null ? '   AC Ascendant' : ''}
      </Text>
      {note && <Text style={[S.note, { marginTop: 10 }]}>{note}</Text>}

      <View style={S.closing}>
        <Text style={S.note}>
          These are your charts, drawn from your own birth data. The readings that explain them are in the full reports at 3dimensions.guide/pricing.
        </Text>
      </View>
    </Frame>
  );
}

export function SampleChartPages({ data, wheel }: { data: ReportData; wheel: WheelModel | null }) {
  return (
    <Document title={`Free chart pages for ${data.firstName}`} author="The 3 Dimensions">
      <BodygraphPage data={data} />
      <PinnaclesPage data={data} />
      {wheel && <WheelPage data={data} wheel={wheel} />}
    </Document>
  );
}
