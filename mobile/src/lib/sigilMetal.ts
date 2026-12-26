import { SIGIL_CENTER, type Point } from './sigil';

/**
 * How light falls on the engraved Sigil. lib/sigil.ts decides what is drawn; this only decides how it shines, so the
 * drawing stays exactly the person's chart. Plain arithmetic, no React.
 */

/** The dial picture is drawn on a page this many Sigil units from its center to its edge. It must match the picture. */
export const DIAL_REACH = 109.55;
export const DIAL_VIEWBOX = `${SIGIL_CENTER - DIAL_REACH} ${SIGIL_CENTER - DIAL_REACH} ${DIAL_REACH * 2} ${DIAL_REACH * 2}`;

/** Toward the lamp: above and a little to the left, the same lamp that lights the gold ring. */
const LAMP: Point = { x: -0.54, y: -0.84 };
/** How far a highlight or a shadow sits from the middle of a wire. */
const LIP = 0.42;

export interface Edge {
  from: Point;
  to: Point;
  /** 0 when the wire runs toward the lamp and shows no bright side, 1 when it lies across the light. */
  shine: number;
  /** The same edge moved onto the wire's lit side, for the highlight. */
  litFrom: Point;
  litTo: Point;
}

/** The sides of a closed shape, each with the light it catches. */
export function litEdges(points: readonly Point[]): Edge[] {
  return points.map((from, i) => {
    const to = points[(i + 1) % points.length]!;
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const len = Math.hypot(dx, dy) || 1;
    const n = { x: -dy / len, y: dx / len };
    const facing = n.x * LAMP.x + n.y * LAMP.y;
    const side = facing >= 0 ? LIP : -LIP;
    const move = (p: Point): Point => ({ x: p.x + n.x * side, y: p.y + n.y * side });
    return { from, to, shine: facing * facing, litFrom: move(from), litTo: move(to) };
  });
}

/** The four faces of the center gem, cut from the middle to each side, with how bright each one is. */
export function gemFacets(diamond: readonly Point[]): { points: Point[]; light: number }[] {
  const LIGHT = [0.72, 0.3, 0.44, 1];
  return diamond.map((p, i) => ({
    points: [{ x: SIGIL_CENTER, y: SIGIL_CENTER }, p, diamond[(i + 1) % diamond.length]!],
    light: LIGHT[i % LIGHT.length]!,
  }));
}

/** A share of a hex color, for the darker faces of the gem. */
export function shade(hex: string, light: number): string {
  const part = (at: number) => Math.round(Math.min(255, parseInt(hex.slice(at, at + 2), 16) * light)).toString(16).padStart(2, '0');
  return `#${part(1)}${part(3)}${part(5)}`;
}
