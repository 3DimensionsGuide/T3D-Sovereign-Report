/**
 * The Bodygraph, drawn from the reader's own chart for a dark plate: the same body the app draws.
 *
 *   - Defined Centers are solid amber, open ones an ivory outline.
 *   - Each active Gate lights its own half of a channel: ivory for conscious (Personality), red for unconscious
 *     (Design), both side by side when both moments lit it. A channel is complete when both halves are lit.
 *   - `gates` adds the numbered Gates; without it the drawing stays simple.
 */
import React from 'react';
import { Circle, G, Path, Polygon, Svg, Text } from '@react-pdf/renderer';
import { C, F } from '../tokens';
import type { ReportData } from '../tokens';
import { BODY_H, BODY_W, CENTER_SHAPES, CURVED, GATE_ANCHORS, SLOTS, slotKey, type Pt } from './bodygraphLayout';

export const CONSCIOUS_ON_DARK = '#F4EFE4';
export const UNCONSCIOUS_ON_DARK = '#E0605F';

type Lit = { conscious: boolean; unconscious: boolean };

export function litGates(gates: ReportData['hdActiveGates']): Map<number, Lit> {
  const out = new Map<number, Lit>();
  for (const g of gates) {
    const l = out.get(g.gate) ?? { conscious: false, unconscious: false };
    if (g.epoch === 'design') l.unconscious = true; else l.conscious = true;
    out.set(g.gate, l);
  }
  return out;
}

const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const n = (v: number) => v.toFixed(1);

/** The half of a channel that belongs to `from`, moved sideways by `off` so two colors can run side by side. */
function half(from: Pt, to: Pt, curve: Pt | undefined, off: number): string {
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  const s = from[0] < to[0] || (from[0] === to[0] && from[1] < to[1]) ? 1 : -1;
  const dx = (-(to[1] - from[1]) / len) * off * s;
  const dy = ((to[0] - from[0]) / len) * off * s;
  const p = ([x, y]: Pt) => `${n(x + dx)} ${n(y + dy)}`;
  if (!curve) return `M ${p(from)} L ${p(mid(from, to))}`;
  const c1 = mid(from, curve);
  return `M ${p(from)} Q ${p(c1)} ${p(mid(c1, mid(curve, to)))}`;
}

// react-pdf's SVG text takes its styling as attributes; its types only know the HTML-like ones.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const type = (fontSize: number, fill: string, fontWeight = 500): any => ({ fontSize, fill, fontWeight, fontFamily: F.sans, textAnchor: 'middle' });

export function BodygraphDrawing({ data, width, gates = false, labels = true }: {
  data: Pick<ReportData, 'hdDefinedCenters' | 'hdActiveGates'>;
  width: number;
  gates?: boolean;
  /** Off for a small drawing, where the Center names would be too small to read. */
  labels?: boolean;
}) {
  const defined = new Set(data.hdDefinedCenters);
  const lit = litGates(data.hdActiveGates);
  // Without the numbered Gates, only complete channels are drawn bright: a lone half would raise a question the
  // simple page does not answer.
  const complete = (a: number, b: number) => lit.has(a) && lit.has(b);
  // The drawing starts at y 28 and ends at 586; the empty margins are left out.
  return (
    <Svg viewBox={`20 16 360 ${BODY_H - 18}`} width={width} height={Math.round((width * (BODY_H - 18)) / 360)}>
      {SLOTS.map(([a, b]) => {
        const pa = GATE_ANCHORS[a]!;
        const pb = GATE_ANCHORS[b]!;
        const curve = CURVED[slotKey(a, b)];
        const d = curve ? `M ${pa[0]} ${pa[1]} Q ${curve[0]} ${curve[1]} ${pb[0]} ${pb[1]}` : `M ${pa[0]} ${pa[1]} L ${pb[0]} ${pb[1]}`;
        return <Path key={slotKey(a, b)} d={d} stroke={CONSCIOUS_ON_DARK} strokeWidth={1.1} strokeOpacity={0.2} fill="none" />;
      })}
      {SLOTS.flatMap(([a, b]) => {
        if (!gates && !complete(a, b)) return [];
        const curve = CURVED[slotKey(a, b)];
        return ([[a, b], [b, a]] as const).flatMap(([g, partner]) => {
          const l = lit.get(g);
          if (!l) return [];
          const from = GATE_ANCHORS[g]!;
          const to = GATE_ANCHORS[partner]!;
          const w = complete(a, b) ? 4.6 : 2.8;
          if (!gates) return [<Path key={`${g}-${partner}`} d={half(from, to, curve, 0)} stroke={C.amber} strokeWidth={4.6} fill="none" />];
          if (l.conscious && l.unconscious) {
            return [
              <Path key={`${g}-${partner}-c`} d={half(from, to, curve, -w / 4)} stroke={CONSCIOUS_ON_DARK} strokeWidth={w / 2} fill="none" />,
              <Path key={`${g}-${partner}-u`} d={half(from, to, curve, w / 4)} stroke={UNCONSCIOUS_ON_DARK} strokeWidth={w / 2} fill="none" />,
            ];
          }
          return [<Path key={`${g}-${partner}`} d={half(from, to, curve, 0)} stroke={l.conscious ? CONSCIOUS_ON_DARK : UNCONSCIOUS_ON_DARK} strokeWidth={w} fill="none" />];
        });
      })}
      {CENTER_SHAPES.map((s) => {
        const on = defined.has(s.id);
        return (
          <G key={s.id}>
            <Polygon
              points={s.polygon.map((p) => p.join(',')).join(' ')}
              fill={on ? C.amber : '#131215'} stroke={on ? C.amber : CONSCIOUS_ON_DARK} strokeWidth={1.4} strokeOpacity={on ? 1 : 0.6}
            />
            {labels && <Text x={s.labelAt[0]} y={s.labelAt[1] + 3} {...type(s.id === 'solar_plexus' ? 7.4 : 9, on ? '#131215' : CONSCIOUS_ON_DARK)}>{s.label}</Text>}
          </G>
        );
      })}
      {gates && Object.entries(GATE_ANCHORS).map(([key, [x, y]]) => {
        const g = Number(key);
        const l = lit.get(g);
        if (!l) return <Circle key={key} cx={x} cy={y} r={1.8} fill={CONSCIOUS_ON_DARK} fillOpacity={0.4} />;
        const fill = l.conscious ? CONSCIOUS_ON_DARK : UNCONSCIOUS_ON_DARK;
        return (
          <G key={key}>
            <Circle cx={x} cy={y} r={7} fill={fill} stroke={l.conscious && l.unconscious ? UNCONSCIOUS_ON_DARK : '#131215'} strokeWidth={l.conscious && l.unconscious ? 2.2 : 1} />
            <Text x={x} y={y + 2.9} {...type(8, l.conscious ? '#131215' : '#FFFFFF', 700)}>{String(g)}</Text>
          </G>
        );
      })}
    </Svg>
  );
}
