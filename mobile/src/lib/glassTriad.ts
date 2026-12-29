/**
 * The Triad as an object in glass and gold: where every piece stands, and how it moves as the whole thing turns.
 *
 * Lengths are in the units the pieces were made in. One unit is `unitOf(width)` points on the screen. x runs right, y runs
 * away from the reader and z runs up. The pictures in `assets/images/triad` were cut to these sizes, so change both or neither.
 * Functions marked 'worklet' also run on the animation thread.
 */
import type { LensName } from '@/components/Lens';

export interface Spot { x: number; z: number }
export const CORNER: Record<LensName, Spot> = {
  vehicle: { x: 0, z: 1.02 },
  road: { x: -1.16, z: -0.72 },
  stoplight: { x: 1.16, z: -0.72 },
};
/** The middle of the coin. */
export const COIN: Spot = { x: 0, z: -0.17 };
/** Radius of the gold ring round each corner, and of the coin. */
export const RING_RADIUS = 0.41;
export const COIN_RADIUS = 0.42;

/** The room the object needs above and below the point the camera looks at, rings and glow included. */
export const ROOM = { above: 1.46, below: 1.26 } as const;

/** Points to a unit, for a Triad drawn in a box this wide. Turned as far as it goes, it still fits. */
export function unitOf(width: number): number {
  return width * 0.285;
}

/** Picture sizes, in units, and how the turning ones are laid out on their sheets. */
export const GEM = { width: 0.92, height: 1.04, columns: 6, rows: 5, step: 3 } as const;
export const PYRAMID = { width: 1.0, height: 0.86, below: 0.02, columns: 6, rows: 5, step: 3 } as const;
export const SPHERE = 1.2;
export const RING = 1.0;
export const COIN_PICTURE = { size: 0.92, columns: 5, rows: 5, step: 7.5, first: -90, frames: 25 } as const;
export const RAIL_PICTURE = { width: 1.92, height: 0.36 } as const;

/** How far it turns to each side, by itself and under a finger. */
export const SWAY = 20;
export const MAX_TURN = 34;
/** Degrees turned for every point the finger moves. */
export const TURN_PER_POINT = 0.32;
/** One sway from side to side, in milliseconds. */
export const SWAY_MS = 5700;

export function clampTurn(degrees: number): number {
  'worklet';
  return Math.max(-MAX_TURN, Math.min(MAX_TURN, degrees));
}

/** How long the sway takes to get from here to there, so it always moves at the same calm speed. */
export function swayTime(from: number, to: number): number {
  return Math.max(900, (Math.abs(to - from) / (SWAY * 2)) * SWAY_MS);
}

const CAMERA = 13;
export interface Seen { x: number; y: number; scale: number }

/** Where a point of the object lands, in points from the middle of the picture, when the object is turned. */
export function seen(x: number, y: number, z: number, turn: number, unit: number): Seen {
  'worklet';
  const a = (turn * Math.PI) / 180;
  const depth = x * Math.sin(a) + y * Math.cos(a);
  const scale = CAMERA / (CAMERA + depth);
  return { x: (x * Math.cos(a) - y * Math.sin(a)) * unit * scale, y: -(z - 0.02) * unit * scale, scale };
}

/** Which picture of a gem or pyramid shows, and how much of the next lies over it. They look the same every quarter turn. */
export function glassFrame(turn: number, step = 3): { index: number; next: number; blend: number } {
  'worklet';
  const count = 90 / step;
  const f = ((((turn % 90) + 90) % 90) / step) % count;
  const index = Math.floor(f);
  return { index, next: (index + 1) % count, blend: f - index };
}

/**
 * The same for the coin, whose pictures run from one edge to the other and which has the same face on both sides. Each
 * picture is also narrowed or widened to the exact angle, so the letters of the two lie on top of each other.
 */
export function coinFrame(turn: number): { index: number; next: number; blend: number; width: number; nextWidth: number } {
  'worklet';
  const a = (((turn + 90) % 180) + 180) % 180 - 90;
  const f = (a + 90) / 7.5;
  const index = Math.min(23, Math.floor(f));
  // Seen almost edge on there is no width left to correct.
  const flat = (i: number) => (Math.abs(a) > 72 ? 1 : Math.cos((a * Math.PI) / 180) / Math.cos(((i * 7.5 - 90) * Math.PI) / 180));
  return { index, next: index + 1, blend: f - index, width: flat(index), nextWidth: flat(index + 1) };
}

/** The three sides, from one lens to the next, in the direction their light changes color. */
export const SIDES: readonly { from: LensName; to: LensName }[] = [
  { from: 'road', to: 'vehicle' },
  { from: 'stoplight', to: 'road' },
  { from: 'vehicle', to: 'stoplight' },
];
/** Each side is a line of light between two gold rods. `out` is away from the light, `y` is in front of it or behind. */
export const LAYERS = {
  back: { y: 0.07, out: 0.036, flip: false },
  light: { y: 0, out: 0, flip: false },
  front: { y: -0.07, out: -0.036, flip: true },
} as const;

export interface Laid { x: number; y: number; angle: number; stretch: number }

/** Where a side's picture is laid: its middle, its slope in degrees, and how much shorter it looks from here. */
export function lay(side: number, layer: keyof typeof LAYERS, turn: number, unit: number): Laid {
  'worklet';
  const a = CORNER[SIDES[side]!.from];
  const b = CORNER[SIDES[side]!.to];
  const length = Math.hypot(b.x - a.x, b.z - a.z);
  const ux = (b.x - a.x) / length;
  const uz = (b.z - a.z) / length;
  const { y, out } = LAYERS[layer];
  const mx = (a.x + b.x) / 2 - uz * out;
  const mz = (a.z + b.z) / 2 + ux * out;
  const half = RAIL_PICTURE.width / 2;
  const p = seen(mx - ux * half, y, mz - uz * half, turn, unit);
  const q = seen(mx + ux * half, y, mz + uz * half, turn, unit);
  const dx = q.x - p.x;
  const dy = q.y - p.y;
  return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, angle: (Math.atan2(dy, dx) * 180) / Math.PI, stretch: Math.hypot(dx, dy) / (RAIL_PICTURE.width * unit) };
}

/** The same side while it is still growing out of its first corner. `grown` goes from 0 to 1. */
export function growing(p: Laid, grown: number, unit: number): Laid {
  'worklet';
  if (grown >= 1) return p;
  const a = (p.angle * Math.PI) / 180;
  const back = (RAIL_PICTURE.width * unit * p.stretch * (1 - grown)) / 2;
  return { ...p, x: p.x - Math.cos(a) * back, y: p.y - Math.sin(a) * back, stretch: p.stretch * grown };
}

/** The thin gold line from the coin to a corner's ring: its middle, slope and length. */
export function spoke(corner: LensName, turn: number, unit: number): { x: number; y: number; angle: number; length: number } {
  'worklet';
  const c = CORNER[corner];
  const dx = c.x - COIN.x;
  const dz = c.z - COIN.z;
  const far = Math.hypot(dx, dz);
  const at = (d: number) => seen((dx / far) * d, 0, COIN.z + (dz / far) * d, turn, unit);
  const p = at(COIN_RADIUS);
  const q = at(far - RING_RADIUS);
  return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, angle: (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI, length: Math.hypot(q.x - p.x, q.y - p.y) };
}

/** The order light runs in: from the Vehicle down to the Road, across to the Stoplight and back up. */
export const RUN: readonly LensName[] = ['vehicle', 'road', 'stoplight'];
/** One lap of the slow light, and of the quick one a tap on the coin sends. */
export const LAP_MS = 5700;
export const RUSH_MS = 1250;
const INSET = 0.36;

/** The running light on one side: where it is, and how bright. `lap` goes from 0 to 3, one for each side. */
export function runner(side: number, lap: number, turn: number, unit: number): { x: number; y: number; light: number } {
  'worklet';
  const f = (((lap % 3) + 3) % 3) - side;
  if (f < 0 || f >= 1) return { x: 0, y: 0, light: 0 };
  const a = CORNER[RUN[side]!];
  const b = CORNER[RUN[(side + 1) % 3]!];
  const length = Math.hypot(b.x - a.x, b.z - a.z);
  const s = INSET / length + (1 - (2 * INSET) / length) * f;
  const p = seen(a.x + (b.x - a.x) * s, 0, a.z + (b.z - a.z) * s, turn, unit);
  return { x: p.x, y: p.y, light: Math.min(1, f * 7, (1 - f) * 7) };
}

/** How brightly a corner answers as the light leaves it or reaches it. */
export function answer(corner: number, lap: number): number {
  'worklet';
  const l = ((lap % 3) + 3) % 3;
  const d = Math.abs(l - corner);
  return Math.max(0, 1 - Math.min(d, 3 - d) / 0.16);
}

/** Each corner lights in turn, then the sides, as `on` goes from 0 to 1. */
export function lit(part: number, on: number): number {
  'worklet';
  const from = part * 0.17;
  const v = Math.max(0, Math.min(1, (on - from) / (part === 3 ? 0.49 : 0.3)));
  return v * v * (3 - 2 * v);
}
