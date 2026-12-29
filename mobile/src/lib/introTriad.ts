/**
 * The moment the birth details become the Triad, and the moment the Triad becomes Today's lamp. The name, the date and
 * the time and place each draw in to a point of light and come out as a piece of glass. The pieces circle the coin for as
 * long as the chart takes, lock into their corners, and at the end stand in a line as a stoplight.
 *
 * Three clocks drive it, all in seconds: `t` from the moment the details are sent, `lock` from the moment the chart is
 * here, and `line` from the moment "See my day" is pressed. Functions marked 'worklet' also run on the animation thread.
 */
import type { LensName } from '@/components/Lens';
import { COIN, CORNER } from './glassTriad';
import type { LampState } from '@/lib/triadTypes';

const clamp = (v: number) => {
  'worklet';
  return v < 0 ? 0 : v > 1 ? 1 : v;
};
/** Eases from 0 to 1 between two moments. */
export function between(from: number, to: number, at: number): number {
  'worklet';
  const v = clamp((at - from) / (to - from));
  return v * v * (3 - 2 * v);
}
/** The same, quick to start and gentle to land. */
export function landing(from: number, to: number, at: number): number {
  'worklet';
  return 1 - Math.pow(1 - clamp((at - from) / (to - from)), 3.2);
}
/** Gold that seats itself: it goes a hair past its place and settles. */
export function seating(from: number, to: number, at: number): number {
  'worklet';
  const v = clamp((at - from) / (to - from));
  return v >= 1 ? 1 : 1 - Math.exp(-5.2 * v) * Math.cos(7.2 * v);
}
const mix = (a: number, b: number, v: number) => {
  'worklet';
  return a + (b - a) * v;
};

/** Which line of the details each piece comes from: the name is the Road, the date the Vehicle, the time and place the Stoplight. */
export const ROW: Record<LensName, number> = { road: 0, vehicle: 1, stoplight: 2 };
/** From one line of the details to the next, in points. */
export const ROW_GAP = 50;
const STEP = 0.12;
/** The details can be read until now, then they draw in. */
const BORN = 0.8;
/** The pieces circle for at least this long, so a fast answer does not feel like a glitch. */
export const CIRCLE_MS = 3000;
/** When each piece reaches its corner, in seconds after the chart is here. */
export const hitAt = (row: number): number => {
  'worklet';
  return 0.75 + row * 0.1;
};
/** Everything is in place and the first light has run round. */
export const LOCK_MS = 2450;
/** From "See my day" to Today. */
export const LINE_MS = 2050;

/** One line of the details: how far it has risen in, and how far it has drawn in to its point of light. */
export function detail(row: number, t: number): { rise: number; gather: number } {
  'worklet';
  return { rise: landing(0.07 + row * 0.06, 0.35 + row * 0.06, t), gather: between(BORN + row * STEP, BORN + 0.3 + row * STEP, t) };
}

export interface Pose { x: number; y: number; z: number; spin: number; on: number; scale: number; opacity: number; glow: number }

/** Where a piece stands in the stoplight: red on top, amber in the middle, green below. */
export const LINE: Record<LensName, number> = { stoplight: 0.98, vehicle: 0, road: -0.98 };

/** One piece of glass at one moment. `unit` is needed only to start it on its own line of the details. */
export function pose(lens: LensName, index: number, t: number, lock: number, line: number, unit: number): Pose {
  'worklet';
  const row = ROW[lens];
  const start = BORN + row * STEP;
  const born = landing(start, start + 0.6, t);
  const out = between(start, start + 0.9, t);
  const locked = between(row * 0.1, hitAt(row), lock);
  const inLine = between(0.05, 0.75, line);

  // Circling the coin, a third of a turn apart, on a ring that leans toward the reader.
  const b = Math.max(0, t - BORN);
  const a = 2.618 * b + 0.35 * Math.sin(b * 1.2) + index * 2.0944 + 1.57;
  const ox = mix(0, 1.12 * Math.cos(a), out);
  const oy = mix(0, 1.12 * Math.sin(a), out);
  const oz = mix(0.06 - ((row - 1) * ROW_GAP) / Math.max(1, unit), COIN.z + 0.46 * Math.sin(a) + 0.05 * Math.sin(b * 2 + index), out);

  const corner = CORNER[lens];
  const x = mix(mix(ox, corner.x, locked), 0, inLine);
  // It swings toward the reader on its way in, so it passes in front of the coin and not through it.
  const y = mix(oy, 0, locked) - 0.5 * Math.sin(Math.PI * locked);
  const z = mix(mix(oz, corner.z, locked), LINE[lens], inLine);

  // The glass looks the same every quarter turn, so it stops on the next one that is a good half turn ahead.
  const at = 110 * b;
  const held = 110 * Math.max(0, b - lock);
  const stop = Math.ceil((held + 100) / 90) * 90;
  const spin = lock > 0 ? mix(held, stop, landing(0, hitAt(row) + 0.15, lock)) : at;

  const hit = hitAt(row);
  const pulse = Math.max(0, Math.sin((b - 0.3) * 2.6 - row * 2.09));
  const on = clamp(0.1 * born + 0.9 * between(hit - 0.12, hit + 0.1, lock) + 0.55 * pulse * (1 - locked) * born);
  const spark = Math.sin(Math.PI * between(start, start + 0.3, t));
  const flare = between(hit - 0.1, hit + 0.05, lock) * (1 - between(hit + 0.05, hit + 0.7, lock));
  return {
    x, y, z, spin, on, scale: born * mix(1, 0.82, inLine), opacity: 1 - between(0.45, 0.8, line), glow: Math.min(1, 0.9 * spark + 0.7 * flare + 0.2 * on),
  };
}

/** True while a piece is passing behind the coin, which then has to be drawn over it. */
export function isBehind(p: { x: number; y: number; z: number }): boolean {
  'worklet';
  return p.y > 0.05 && Math.hypot(p.x - COIN.x, p.z - COIN.z) < 0.78;
}

/** How much of the rails, the thin lines, the rings and the coin is there. */
export function setting(t: number, lock: number, line: number): { rails: number; spokes: number; rings: number; coin: number; gold: number } {
  'worklet';
  return {
    rails: between(0.62, 1.15, lock),
    spokes: between(0.95, 1.3, lock),
    rings: lock > 0.72 ? seating(0.72, 1.5, lock) : 0,
    coin: landing(BORN + 0.35, BORN + 1.1, t) * mix(0.8, 1, between(0.6, 1.1, lock)),
    gold: 1 - between(0, 0.35, line),
  };
}

/** Which light of the stoplight stands for the day. */
export const LIGHT_OF: Record<LampState, LensName> = { pause: 'stoplight', slow: 'vehicle', go: 'road' };
/** The glass of Today's lamp on the 390-point picture. It sits a little higher or lower in each of the three. */
const LAMP_Y: Record<LampState, number> = { go: 240, slow: 235, pause: 228 };
const LAMP_RADIUS = 140;
export function lampGlass(state: LampState, width: number): { y: number; radius: number } {
  const k = width / 390;
  return { y: LAMP_Y[state] * k, radius: LAMP_RADIUS * k };
}

/** The round lights that replace the glass: their radius in units, and the size of their picture against it. */
export const BEAD_RADIUS = 0.2535;
export const BEAD_PICTURE = 0.4 / 0.1179;

/** The stoplight at one moment: the lights fading in, the two that go out, and the one that comes nearer until it is the lamp. */
export function stoplight(line: number): { beads: number; others: number; othersLit: number; own: number; near: number; lamp: number; room: number } {
  'worklet';
  return {
    beads: between(0.45, 0.8, line),
    others: 1 - between(1, 1.3, line),
    othersLit: 1 - between(0.85, 1.05, line),
    own: 1 - between(1.5, 1.6, line),
    near: between(1, 1.8, line),
    lamp: between(1.2, 1.5, line),
    room: between(1.65, 1.98, line),
  };
}
