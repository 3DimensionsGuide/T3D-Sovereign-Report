/**
 * The corners of the still Triad drawing, and small color and timing helpers shared by the logo lights and the glass
 * Triad. Pure numbers (no React), so they can be tested. Functions marked 'worklet' also run on the animation thread.
 */

export interface Pt { x: number; y: number }

/** The three corners, in the same 100 x 100 box the portrait is drawn in. */
export const CORNER_V: Pt = { x: 50, y: 28 };
export const CORNER_R: Pt = { x: 17, y: 66 };
export const CORNER_S: Pt = { x: 83, y: 66 };

/** Keeps a number between 0 and 1. */
export function clamp01(v: number): number {
  'worklet';
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/**
 * Splits one 0 to 1 power-on value into `count` steps that light in turn.
 * Step `index` starts once the earlier ones are `overlap` of the way along.
 */
export function stagger(on: number, index: number, count: number, overlap = 0.35): number {
  'worklet';
  if (on >= 1) return 1;
  const span = 1 + (count - 1) * (1 - overlap);
  const start = (index * (1 - overlap)) / span;
  return clamp01((on - start) / (1 / span));
}

/** A value that repeats from 0 up to 1 and wraps, shifted by `shift`. */
export function wrap01(v: number): number {
  'worklet';
  return v - Math.floor(v);
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

/** Mixes two #rrggbb colours: 0 gives `a`, 1 gives `b`. */
export function mixHex(a: string, b: string, t: number): string {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  const c = x.map((v, i) => Math.round(v + (y[i] - v) * t));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}
