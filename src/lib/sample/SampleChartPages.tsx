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
import { ChartPlate, PLATE_FAINT, PLATE_INK, TechnicalLines } from '../report/shared/PageComponents';
import { C, F, PAGE } from '../report/tokens';
import { ageOn, todayIso } from '../numerology/personalYear';
import type { ReportData } from '../report/tokens';
import { CENTER_DISPLAY_NAME } from '../report/section3/hd-content';
import { BodygraphDiagram, bodygraphModel } from '../report/advanced/vehicle/Page02Bodygraph';
import {
  BODY_GLYPHS, SIGN_GLYPHS, elementOf, findAspects, pointAt, spreadLongitudes, type WheelModel,
} from './natalWheel';

const S = StyleSheet.create({
  page: { paddingTop: 0, paddingBottom: PAGE.marginV, backgroundColor: '#F5F5F3', fontFamily: F.sans },
  line: { position: 'absolute', top: 18.75, left: PAGE.marginH, width: 44, height: 2.5 },
  content: { flex: 1, paddingHorizontal: PAGE.marginH, paddingTop: 40 },
  tag: { fontFamily: F.sans, fontSize: 8.5, fontWeight: 500, letterSpacing: 2.5, color: C.parchmentFaint, textTransform: 'uppercase', marginBottom: 8 },
  heading: { fontFamily: F.display, fontSize: 24, fontWeight: 400, color: C.base, lineHeight: 1.15, marginBottom: 8 },
  sub: { fontFamily: F.sans, fontSize: 10.5, fontWeight: 300, color: C.parchmentFaint, lineHeight: 1.5, marginBottom: 18, maxWidth: 430 },
  rule: { width: PAGE.contentWidth, height: 0.5, backgroundColor: C.base, opacity: 0.1, marginBottom: 20 },
  footer: { position: 'absolute', left: PAGE.marginH, right: PAGE.marginH, bottom: 38, flexDirection: 'row', justifyContent: 'space-between' },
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
  // On the dark plate: graphite cells, ivory numbers, the current one lit in emerald.
  phase: { flex: 1, borderWidth: 0.6, borderColor: '#3A3833', backgroundColor: '#1B1A1D', paddingVertical: 24, paddingHorizontal: 10, alignItems: 'center', borderRadius: 3 },
  phaseNow: { borderColor: '#2FA866', borderWidth: 1.4, backgroundColor: '#12261B' },
  phaseState: { fontFamily: F.sans, fontSize: 7, fontWeight: 500, letterSpacing: 1.5, textTransform: 'uppercase', color: PLATE_FAINT, marginBottom: 8 },
  phaseNum: { fontFamily: F.display, fontSize: 46, color: PLATE_INK, lineHeight: 1.15, marginBottom: 4 },
  phaseAges: { fontFamily: F.sans, fontSize: 9, color: PLATE_INK, marginTop: 10 },
  badge: { marginTop: 10, backgroundColor: C.emerald, paddingVertical: 2.5, paddingHorizontal: 8, borderRadius: 2 },
  badgeText: { fontFamily: F.sans, fontSize: 7, fontWeight: 500, letterSpacing: 1.5, color: '#FFFFFF' },
  span: { marginTop: 30 },
  spanTitle: { fontFamily: F.sans, fontSize: 7.5, fontWeight: 500, letterSpacing: 1.4, color: '#5BD08F', textTransform: 'uppercase', marginBottom: 16 },
  spanBar: { flexDirection: 'row', height: 14, gap: 2 },
  spanTicks: { flexDirection: 'row', gap: 2, marginTop: 5 },
  spanTick: { fontFamily: F.sans, fontSize: 7.5, color: PLATE_FAINT },
  here: { position: 'absolute', top: -9, width: 0, height: 0 },
  hereLabel: { fontFamily: F.sans, fontSize: 7, fontWeight: 500, color: PLATE_INK, position: 'absolute', top: -20, left: -60, width: 120, textAlign: 'center' },
  hereLine: { position: 'absolute', top: -6, left: -0.75, width: 1.5, height: 26, backgroundColor: PLATE_INK },
  lifePath: { marginTop: 30, borderTopWidth: 0.5, borderTopColor: C.rule, paddingTop: 16, flexDirection: 'row', alignItems: 'center', gap: 16 },
  lifePathNum: { fontFamily: F.display, fontSize: 34, color: C.emerald, minWidth: 64 },
  lifePathLabel: { fontFamily: F.sans, fontSize: 8, fontWeight: 500, letterSpacing: 1.4, color: C.emerald, textTransform: 'uppercase', marginBottom: 3 },
  note: { fontFamily: F.sans, fontSize: 9, fontWeight: 300, color: C.parchmentFaint, lineHeight: 1.55, maxWidth: 440 },

  wheelBox: { alignItems: 'center', marginTop: -6, marginBottom: 10 },
  tableWrap: { flexDirection: 'row', gap: 24 },
  tableCol: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4.5, borderBottomWidth: 0.5, borderBottomColor: C.ruleFaint },
  cBody: { width: 62, fontFamily: F.sans, fontSize: 8.5, fontWeight: 500, color: C.base },
  cPlace: { flex: 1, fontFamily: F.sans, fontSize: 8.5, color: C.base },
  cRx: { width: 16, fontFamily: F.sans, fontSize: 8, fontWeight: 500, color: C.crimson },
  cHouse: { width: 28, fontFamily: F.sans, fontSize: 8, color: C.parchmentFaint, textAlign: 'right' },
  keyBlock: { marginTop: 2 },
  keyLine: { fontFamily: F.sans, fontSize: 7.5, color: C.parchmentFaint, lineHeight: 1.75 },
  sym: { fontFamily: 'T3D Astro Symbols', fontSize: 9, color: C.base },
  closing: { marginTop: 18, borderTopWidth: 0.5, borderTopColor: C.rule, paddingTop: 12 },
});

function Frame(props: {
  accent: string; tag: string; title: string; sub: string; firstName: string; children: React.ReactNode;
}) {
  return (
    <Page size="LETTER" style={S.page}>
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
        <ChartPlate padding={16}><BodygraphDiagram model={model} theme="dark" /></ChartPlate>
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
      <ChartPlate padding={20}>
      <View style={[S.road, { alignSelf: 'stretch' }]}>
        {data.pinnacles.map((p, i) => (
          <View key={i} style={i === now ? [S.phase, S.phaseNow] : S.phase}>
            <Text style={S.phaseState}>{i < now ? 'Behind you' : i === now ? 'Current' : 'Ahead'}</Text>
            <Text style={S.phaseNum}>{p.number}</Text>
            <Text style={S.phaseAges}>{p.endAge === null ? `Age ${p.startAge} on` : `Ages ${p.startAge} to ${p.endAge}`}</Text>
            {i === now && <View style={S.badge}><Text style={S.badgeText}>NOW</Text></View>}
          </View>
        ))}
      </View>

      <View style={[S.span, { alignSelf: 'stretch' }]}>
        <Text style={S.spanTitle}>Your life from birth to 90</Text>
        <View style={{ position: 'relative' }}>
          <View style={S.spanBar}>
            {spans.map((sp, i) => (
              <View key={i} style={{ flex: sp.weight, backgroundColor: i === now ? '#2FA866' : i < now ? '#3A3A3E' : '#1E3A2B', borderRadius: 2 }} />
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
      </ChartPlate>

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
const R_OUT = 166;       // outer edge of the sign band
const R_SIGN = 136;      // inner edge of the sign band
const R_LABEL = 119;     // planet symbols
const R_HOUSE = 94;      // outer edge of the house ring
const R_ASP = 78;        // the circle the aspect lines are drawn inside
const SYMBOLS = 'T3D Astro Symbols';
// Element tints for the sign band: Fire, Earth, Air, Water.
export type WheelTheme = 'light' | 'dark';
// Light: pale element tints on paper. Dark: deep element tints, ivory symbols and gold rings, for a dark plate.
const WHEEL_PALETTE: Record<WheelTheme, { element: readonly string[]; ring: string; faint: string; center: string; symbol: string; hard: string; soft: string }> = {
  light: { element: [C.crimsonLight, C.emeraldLight, C.amberLight, '#E6EDF5'], ring: C.base, faint: C.parchmentFaint, center: '#FFFFFF', symbol: C.base, hard: C.crimson, soft: C.emerald },
  dark:  { element: ['#3A1A1D', '#132B1E', '#3A2D12', '#17233A'], ring: '#B8963A', faint: '#7A7468', center: '#100F12', symbol: '#F4EFE4', hard: '#E0605F', soft: '#4CC47F' },
};

// react-pdf's SVG text takes its styling as attributes; its types only know the HTML-like ones.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const svgText = (fontSize: number, fill: string, fontWeight = 500, fontFamily: string = F.sans): any => ({ fontSize, fill, fontWeight, fontFamily, textAnchor: 'middle' });

const arcPoints = (r: number, from: number, to: number, edge: number): string => {
  const pts: string[] = [];
  for (let l = from; l <= to + 1e-9; l += 3) {
    const p = pointAt(CX, CX, r, l, edge);
    pts.push(`${p.x.toFixed(2)},${p.y.toFixed(2)}`);
  }
  return pts.join(' ');
};

// Note: react-pdf only loads a font when ordinary (non-SVG) text uses it, and SVG text then reuses it. The
// wheel page's key line, set in the same symbols font, is what makes the symbols below render; any page
// that draws <Wheel> must also contain ordinary text in 'T3D Astro Symbols'.
export function Wheel({ model, theme = 'light', size = 370, timeNote: showNote = true }: { model: WheelModel; theme?: WheelTheme; size?: number; timeNote?: boolean }) {
  const P = WHEEL_PALETTE[theme];
  const edge = model.leftEdge;
  const exact = model.ascLongitude !== null;
  const firstSign = Math.round(edge / 30);

  const labels: { key: string; glyph: string; lon: number; isAsc: boolean }[] = model.bodies.map(b => ({
    key: b.key, glyph: BODY_GLYPHS[b.key] ?? b.abbr, lon: b.longitude, isAsc: false,
  }));
  const shown = spreadLongitudes([...labels.map(l => l.lon), ...(model.ascLongitude !== null ? [model.ascLongitude] : [])], 9);
  const ascShown = model.ascLongitude !== null ? shown[labels.length]! : null;
  const aspects = findAspects(model.bodies);
  const lonOf = (key: string) => model.bodies.find(b => b.key === key)!.longitude;

  return (
    <Svg viewBox={`0 0 ${VB} ${VB}`} width={size} height={size}>
      {/* Sign band, each sign tinted by its element */}
      {Array.from({ length: 12 }, (_, k) => {
        const a = edge + k * 30;
        const outer = arcPoints(R_OUT, a, a + 30, edge);
        const inner = arcPoints(R_SIGN, a, a + 30, edge).split(' ').reverse().join(' ');
        return <Polygon key={k} points={`${outer} ${inner}`} fill={P.element[elementOf(firstSign + k)]} />;
      })}
      <Circle cx={CX} cy={CX} r={R_OUT} stroke={P.ring} strokeWidth={0.9} fill="none" />
      <Circle cx={CX} cy={CX} r={R_SIGN} stroke={P.ring} strokeWidth={0.5} fill="none" />
      <Circle cx={CX} cy={CX} r={R_HOUSE} stroke={P.faint} strokeWidth={0.5} fill="none" />
      <Circle cx={CX} cy={CX} r={R_ASP} stroke={P.faint} strokeWidth={0.5} fill={P.center} />

      {/* Sign boundaries and sign symbols; with an exact time also house lines and numbers */}
      {Array.from({ length: 12 }, (_, k) => {
        const start = edge + k * 30;
        const a = pointAt(CX, CX, R_SIGN, start, edge);
        const b = pointAt(CX, CX, R_OUT, start, edge);
        const h0 = pointAt(CX, CX, R_ASP, start, edge);
        const h1 = pointAt(CX, CX, R_HOUSE, start, edge);
        const sym = pointAt(CX, CX, (R_OUT + R_SIGN) / 2, start + 15, edge);
        const num = pointAt(CX, CX, (R_HOUSE + R_ASP) / 2, start + 15, edge);
        return (
          <React.Fragment key={k}>
            <Line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={P.ring} strokeWidth={0.5} />
            {exact && <Line x1={h0.x} y1={h0.y} x2={h1.x} y2={h1.y} stroke={P.faint} strokeWidth={0.4} />}
            <Text x={sym.x} y={sym.y + 4.2} {...svgText(12, P.symbol, 400, SYMBOLS)}>
              {SIGN_GLYPHS[(firstSign + k) % 12]}
            </Text>
            {exact && (
              <Text x={num.x} y={num.y + 2.6} {...svgText(7, P.faint, 400)}>{k + 1}</Text>
            )}
          </React.Fragment>
        );
      })}

      {/* Aspect lines: tension (squares, oppositions) solid red; ease (trines, sextiles) dashed green */}
      {aspects.map((asp, i) => {
        const p = pointAt(CX, CX, R_ASP, lonOf(asp.a), edge);
        const q = pointAt(CX, CX, R_ASP, lonOf(asp.b), edge);
        return asp.hard
          ? <Line key={i} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={P.hard} strokeWidth={0.7} />
          : <Line key={i} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={P.soft} strokeWidth={0.7} strokeDasharray="3 2" />;
      })}
      {model.bodies.map(b => {
        const p = pointAt(CX, CX, R_ASP, b.longitude, edge);
        return <Circle key={b.key} cx={p.x} cy={p.y} r={1.5} fill={P.symbol} />;
      })}

      {!exact && showNote && (
        <>
          <Text x={CX} y={CX - 2} {...svgText(6.5, P.faint, 400)}>Birth time not exact:</Text>
          <Text x={CX} y={CX + 8} {...svgText(6.5, P.faint, 400)}>no houses or Ascendant</Text>
        </>
      )}

      {/* Planets: a tick at the true position, a short leader, and the symbol spread clear of its neighbours */}
      {labels.map((l, i) => {
        const t0 = pointAt(CX, CX, R_SIGN, l.lon, edge);
        const t1 = pointAt(CX, CX, R_SIGN - 6, l.lon, edge);
        const m = pointAt(CX, CX, R_LABEL + 8, shown[i]!, edge);
        const p = pointAt(CX, CX, R_LABEL, shown[i]!, edge);
        return (
          <React.Fragment key={l.key}>
            <Line x1={t0.x} y1={t0.y} x2={t1.x} y2={t1.y} stroke={C.crimson} strokeWidth={1.2} />
            <Line x1={t1.x} y1={t1.y} x2={m.x} y2={m.y} stroke={C.crimson} strokeWidth={0.4} />
            <Text x={p.x} y={p.y + 4.2} {...svgText(12, P.symbol, 400, SYMBOLS)}>{l.glyph}</Text>
          </React.Fragment>
        );
      })}

      {/* The Ascendant, at the left edge of the first house */}
      {model.ascLongitude !== null && ascShown !== null && (() => {
        const t0 = pointAt(CX, CX, R_OUT, model.ascLongitude, edge);
        const t1 = pointAt(CX, CX, R_HOUSE, model.ascLongitude, edge);
        const p = pointAt(CX, CX, R_LABEL, ascShown, edge);
        return (
          <>
            <Line x1={t0.x} y1={t0.y} x2={t1.x} y2={t1.y} stroke={C.crimson} strokeWidth={1.6} />
            <Text x={p.x} y={p.y + 3} {...svgText(8.5, C.crimson, 500)}>AC</Text>
          </>
        );
      })()}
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
      <View style={S.wheelBox}><ChartPlate padding={14}><Wheel model={wheel} theme="dark" size={330} /></ChartPlate></View>

      <View style={S.keyBlock}>
        <Text style={S.keyLine}>
          <Text style={S.sym}>{SIGN_GLYPHS.slice(0, 6).join('  ')}</Text>
          {'   '}Aries · Taurus · Gemini · Cancer · Leo · Virgo
        </Text>
        <Text style={S.keyLine}>
          <Text style={S.sym}>{SIGN_GLYPHS.slice(6).join('  ')}</Text>
          {'   '}Libra · Scorpio · Sagittarius · Capricorn · Aquarius · Pisces
        </Text>
        <Text style={S.keyLine}>
          <Text style={S.sym}>{wheel.bodies.map(b => BODY_GLYPHS[b.key]).join('  ')}</Text>
          {'   '}{wheel.bodies.map(b => b.name).join(' · ')}{wheel.ascLongitude !== null ? ' · AC Ascendant' : ''}
        </Text>
        <Text style={S.keyLine}>
          Lines inside the wheel join planets in aspect. Solid red: squares and oppositions. Dashed green: trines and sextiles. Sign colors: red fire, green earth, gold air, blue water.
        </Text>
      </View>
      {note && <Text style={[S.note, { marginTop: 8 }]}>{note}</Text>}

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
