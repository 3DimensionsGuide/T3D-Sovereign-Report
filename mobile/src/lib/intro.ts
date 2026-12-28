/**
 * The first launch: one dial that is built from what the person tells us, then opened into the three readings.
 * Plain rules and arithmetic only, so they can be tested without a phone. components/intro draws it.
 */
import type { LensName } from '../components/Lens';

export type Scene = 'date' | 'look' | 'name' | 'time' | 'place' | 'set' | LensName | 'triad';

/**
 * Someone new starts with the date and gets a first look. Someone who already gave a date (from an invite) or is
 * editing starts with the name, and the date follows it so it can still be changed.
 */
const NEW: readonly Scene[] = ['date', 'look', 'name', 'time', 'place', 'set'];
const KNOWN: readonly Scene[] = ['name', 'date', 'time', 'place', 'set'];
export const introOrder = (dateKnown: boolean): readonly Scene[] => (dateKnown ? KNOWN : NEW);

export function sceneAfter(scene: Scene, dateKnown: boolean): Scene {
  const order = introOrder(dateKnown);
  const at = order.indexOf(scene);
  return at < 0 ? scene : order[Math.min(at + 1, order.length - 1)]!;
}
/** The scene the Back arrow goes to, or null on the first one and once the chart is being set. */
export function sceneBefore(scene: Scene, dateKnown: boolean): Scene | null {
  if (scene === 'set') return null;
  const order = introOrder(dateKnown);
  const at = order.indexOf(scene);
  return at <= 0 ? null : order[at - 1]!;
}

export const GLASS: readonly LensName[] = ['vehicle', 'road', 'stoplight'];
export const isGlass = (scene: Scene): scene is LensName => (GLASS as readonly string[]).includes(scene);

/** Which steps count toward "step 2 of 4" for a screen reader. The first look is a pause, not a step. */
export function stepOf(scene: Scene, dateKnown: boolean): { at: number; of: number } | null {
  const steps = introOrder(dateKnown).filter((s): boolean => s !== 'look' && s !== 'set');
  const at = steps.indexOf(scene);
  return at < 0 ? null : { at: at + 1, of: steps.length };
}

export const MIN_AGE = 13;
export function isTooYoung(birth: Date, today: Date): boolean {
  return birth > new Date(today.getFullYear() - MIN_AGE, today.getMonth(), today.getDate());
}

const pad = (n: number) => String(n).padStart(2, '0');
/** Written from the phone's own calendar, so a date never slips by a day. */
export const toDateString = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const toTimeString = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

/** The hour hand's angle: straight up at twelve, a full turn every twelve hours. */
export const clockAngle = (hours: number, minutes: number): number => ((hours % 12) + minutes / 60) * 30;
/** The same angle, written as the one nearest to where the light already is, so it never runs the long way round. */
export function nearestTurn(from: number, to: number): number {
  const gap = (((to - from) % 360) + 540) % 360 - 180;
  return from + gap;
}

/** The letters go round this circle, in Sigil units, and may fill this much of it. */
export const ENGRAVE_RADIUS = 75.6;
const ENGRAVE_ARC = 2 * Math.PI * ENGRAVE_RADIUS * (300 / 360);
/** How wide each capital of the bold text font is, as a share of its size. Anything else is taken as average. */
const CAPITAL: Readonly<Record<string, number>> = {
  A: 0.71, B: 0.64, C: 0.74, D: 0.71, E: 0.58, F: 0.56, G: 0.78, H: 0.71, I: 0.27, J: 0.54, K: 0.65, L: 0.56, M: 0.89, N: 0.73, O: 0.78, P: 0.61,
  Q: 0.78, R: 0.63, S: 0.6, T: 0.6, U: 0.69, V: 0.71, W: 1.02, X: 0.67, Y: 0.64, Z: 0.58, '\u00b7': 0.25, '-': 0.58, "'": 0.2, '\u2019': 0.26, '.': 0.25, ' ': 0.23,
};
const GAP = 0.34;
const widthOf = (ch: string) => CAPITAL[ch] ?? CAPITAL[ch.normalize('NFD').charAt(0)] ?? 0.66;

/** The name as it is cut into the dial, at a size that always fits the ring. */
export function engraving(first: string, middle: string, last: string): { text: string; size: number } {
  const text = [first, middle, last].map((s) => s.trim().replace(/\s+/g, ' ')).filter(Boolean).join(' \u00b7 ').toLocaleUpperCase();
  const share = [...text].reduce((sum, ch) => sum + widthOf(ch) + GAP, 0);
  const size = Math.min(10.5, ENGRAVE_ARC / Math.max(1, share));
  return { text, size: Math.round(size * 100) / 100 };
}

/** Each letter and the angle it stands at, in degrees from the top, so the name is centered at twelve o'clock. */
export function engravedLetters(text: string, size: number): { ch: string; angle: number }[] {
  const chars = [...text];
  const step = chars.map((ch) => (((widthOf(ch) + GAP) * size) / ENGRAVE_RADIUS) * (180 / Math.PI));
  let at = -step.reduce((a, b) => a + b, 0) / 2;
  return chars.map((ch, i) => {
    const angle = at + step[i]! / 2;
    at += step[i]!;
    return { ch, angle };
  }).filter((l) => l.ch !== ' ');
}

export interface DialSpot { size: number; centerY: number }
/**
 * Where the dial sits: as large as the room above the words allows. When there is very little room (a small phone,
 * or the keyboard is up) it stays large and only its top shows, which is where the name is being engraved.
 */
export function dialSpot(width: number, top: number, room: number): DialSpot {
  const size = Math.min(width, room * 1.08);
  if (size >= 210) return { size: Math.round(size), centerY: Math.round(top + room / 2) };
  const large = Math.min(width, 330);
  return { size: Math.round(large), centerY: Math.round(top + large * 0.46) };
}

/** Today's lamp: its glass, as the dial must stand to become it. Measured on the 390-point lamp picture. */
export function lampSpot(width: number): DialSpot {
  const k = width / 390;
  return { size: Math.round(338 * k), centerY: Math.round(235 * k) };
}

const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
/** Where a birth date alone puts the Sun's stone. An older server does not send the degree; the middle of the sign is used. */
export function sunLongitude(sign: string, degree: number | undefined): number {
  return Math.max(0, SIGNS.indexOf(sign)) * 30 + (degree ?? 14) + 0.5;
}

/** When each part of the finished chart lands, in milliseconds from the moment the chart arrives. */
export const SETTING = { road: 0, moon: 350, rising: 800, beams: 1050, gem: 1650, done: 2700 } as const;
