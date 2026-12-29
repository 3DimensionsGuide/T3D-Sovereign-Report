import { ALL_CHANNEL_PAIRS } from '../charts/bodygraph';
import { CENTER_SHAPES, CURVED_CHANNELS, GATE_ANCHORS, type Pt } from '../charts/bodygraphLayout';
import type { BodygraphData, Epoch } from '../charts/chartTypes';
import { glassPoint, OPENER_W } from './opener';

/**
 * The glass bodygraph of My Chart: where things are on the picture, in the picture's own points (390 wide). The picture
 * is the one Readings opens with. Only the part that holds the body is shown here.
 */
export const GLASS_VIEW = { top: 34, height: 452 } as const;

export const glassHeight = (width: number): number => Math.round((GLASS_VIEW.height * width) / OPENER_W);

const middle = (id: string): Pt => {
  const shape = CENTER_SHAPES.find((c) => c.id === id)!;
  const n = shape.polygon.length;
  return glassPoint([shape.polygon.reduce((s, p) => s + p[0], 0) / n, shape.polygon.reduce((s, p) => s + p[1], 0) / n]);
};

/** One place to touch for each Center, at the middle of its glass. */
export const GLASS_CENTERS: readonly { id: string; x: number; y: number }[] = CENTER_SHAPES.map((c) => {
  const [x, y] = middle(c.id);
  return { id: c.id, x, y };
});

/** The outline round a chosen Center: its own shape, a little larger, so it frames the glass without touching it. */
export function centerOutline(id: string, room = 8): string {
  const shape = CENTER_SHAPES.find((c) => c.id === id);
  if (!shape) return '';
  const [mx, my] = middle(id);
  return shape.polygon.map((p, i) => {
    const [x, y] = glassPoint(p);
    const far = Math.hypot(x - mx, y - my);
    // A triangle's points are sharp, so they reach further out to keep the same room along the sides.
    const k = (far + room * (shape.polygon.length === 3 ? 2 : Math.SQRT2)) / far;
    return `${i === 0 ? 'M' : 'L'} ${(mx + (x - mx) * k).toFixed(1)} ${(my + (y - my) * k).toFixed(1)}`;
  }).join(' ') + ' Z';
}

export type GateSide = Epoch | 'both';

/** The gates active in one Center, low to high, with the side each comes from. */
export function centerGates(hd: BodygraphData, id: string): { gate: number; side: GateSide }[] {
  const found = new Map<number, Set<Epoch>>();
  for (const g of hd.gates) if (g.center === id) found.set(g.gate, (found.get(g.gate) ?? new Set<Epoch>()).add(g.epoch));
  return [...found].sort((a, b) => a[0] - b[0]).map(([gate, s]) => ({ gate, side: s.size === 2 ? 'both' : [...s][0]! }));
}

/** The shortest dashed line, in the drawing's own units. */
const STUB_MIN = 34;

export interface GateStub { gate: number; side: GateSide; d: string }

/** A short dashed line from each gate that has no partner anywhere (the ones the sentence names), pointing at the gate that would complete it. */
export function hangingStubs(hd: BodygraphData, id: string): GateStub[] {
  const active = new Set(hd.gates.map((g) => g.gate));
  const at = (p: Pt) => glassPoint(p).map((n) => n.toFixed(1)).join(' ');
  const joined = new Set(hd.channels.flatMap((c) => c.gates));
  return centerGates(hd, id).filter((g) => !joined.has(g.gate)).flatMap(({ gate, side }) =>
    ALL_CHANNEL_PAIRS.filter(([a, b]) => (a === gate || b === gate) && !active.has(a === gate ? b : a)).map(([a, b]) => {
      const from = GATE_ANCHORS[gate]!;
      const to = GATE_ANCHORS[a === gate ? b : a]!;
      const bend = CURVED_CHANNELS[`${Math.min(a, b)}-${Math.max(a, b)}`];
      const aim = bend ?? to;
      // Long enough to clear the outline round the Center, even where the next Center is very close.
      const far = Math.hypot(aim[0] - from[0], aim[1] - from[1]);
      const part = Math.min(1, Math.max(0.42, STUB_MIN / far));
      const end: Pt = [from[0] + (aim[0] - from[0]) * part, from[1] + (aim[1] - from[1]) * part];
      return { gate, side, d: `M ${at(from)} L ${at(end)}` };
    }));
}
