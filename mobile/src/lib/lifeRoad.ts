/**
 * The road of a whole life, for My Chart. It is the Timeline's night road seen over decades instead of days: the four
 * Pinnacles are four stretches of it, birth is at the reader's feet, and a trail of light runs from birth to today. Plain
 * arithmetic with no React, so it can be tested without a phone. All sizes are on the same 390-point picture.
 */
import type { NameColumn, PhaseCard } from './numerologyTypes';
import { dayAt, roadHalfWidth, roadMiddle, roadPoint, type Point } from './roadHero';

/** The part of the picture the panel shows. */
export const LIFE_TOP = 128;
export const LIFE_BOTTOM = 676;
export const LIFE_HEIGHT = LIFE_BOTTOM - LIFE_TOP;

/** How high up the picture each chapter begins. The last number is where the fourth runs out of sight. */
const ENDS = [648, 500, 384, 302, 238] as const;
/** The light keeps to one side of the road, so the numbers painted on the other side stay clear of it. */
export const LANE = -0.5;
/** With no end to the last chapter, it is drawn as if it lasted this many years. */
const LAST_YEARS = 40;

export const chapterCount = (chapters: readonly PhaseCard[]): number => Math.min(chapters.length, ENDS.length - 1);

function years(from: string, to: string): number {
  return (Date.parse(`${to.slice(0, 10)}T12:00:00Z`) - Date.parse(`${from.slice(0, 10)}T12:00:00Z`)) / (365.2425 * 86_400_000);
}

export interface Here { chapter: number; y: number; point: Point; age: number }

/** Where today is on the road, or null when no chapter holds it. */
export function hereOn(chapters: readonly PhaseCard[], today: string): Here | null {
  const i = chapters.findIndex((c) => c.current);
  if (i < 0 || i >= ENDS.length - 1) return null;
  const c = chapters[i]!;
  const span = c.endsOn ? years(c.startsOn, c.endsOn) : LAST_YEARS;
  const share = Math.min(0.94, Math.max(0.06, years(c.startsOn, today) / Math.max(1, span)));
  const y = ENDS[i]! + (ENDS[i + 1]! - ENDS[i]!) * share;
  return { chapter: i, y, point: { x: roadPoint(dayAt(y), LANE).x, y }, age: c.startAge + Math.floor(years(c.startsOn, today) + 0.001) };
}

const num = (n: number) => n.toFixed(1);

/** One chapter's stretch of road as an SVG path, between two shares of its width. */
export function stretch(chapter: number, left = -0.97, right = 0.97): string {
  const [from, to] = [ENDS[chapter]!, ENDS[chapter + 1]!];
  const n = 18;
  const side = (across: number) => Array.from({ length: n + 1 }, (_, k) => roadPoint(dayAt(from + ((to - from) * k) / n), across));
  const pts = [...side(left), ...side(right).reverse()];
  return `M${pts.map((p) => `${num(p.x)} ${num(p.y)}`).join('L')}Z`;
}

/** The two edges of a stretch, as open lines. */
export function edges(chapter: number): [string, string] {
  const [from, to] = [ENDS[chapter]!, ENDS[chapter + 1]!];
  const line = (across: number) => `M${Array.from({ length: 19 }, (_, k) => roadPoint(dayAt(from + ((to - from) * k) / 18), across)).map((p) => `${num(p.x)} ${num(p.y)}`).join('L')}`;
  return [line(-0.985), line(0.985)];
}

export interface Painted { x: number; y: number; size: number }

/** Where a chapter's number is painted on the road, and how large: they shrink as the road does. */
export function numeral(chapter: number): Painted {
  // A little nearer than the middle, where the eye takes the middle of a stretch to be.
  const y = ENDS[chapter]! + (ENDS[chapter + 1]! - ENDS[chapter]!) * 0.47;
  const half = roadHalfWidth(dayAt(y));
  return { x: roadPoint(dayAt(y), 0.26).x, y, size: Math.round(Math.min(92, Math.max(26, half * 0.72))) };
}

/** The line across the road where a chapter begins, and where its age stands beside the road. */
export function milestone(chapter: number): { path: string; y: number; x: number; side: 'left' | 'right' } {
  const y = ENDS[chapter]!;
  const day = dayAt(y);
  const [a, b] = [roadPoint(day, -0.95), roadPoint(day, 0.95)];
  const half = roadHalfWidth(day);
  const right = roadMiddle(day) + half + 10;
  const side = right + 58 <= 386 ? 'right' : 'left';
  return { path: `M${num(a.x)} ${num(a.y)}L${num(b.x)} ${num(b.y)}`, y, x: side === 'right' ? right : roadMiddle(day) - half - 10, side };
}

const HERE_WIDTH = 92;
/** The road's left edge at a height. */
const edgeAt = (y: number) => roadMiddle(dayAt(y)) - roadHalfWidth(dayAt(y));
/**
 * Where "You are here" is written: on the grass left of the road, level with the light, or right of it where the road has
 * swung left. Low in the picture there is no grass on either side, so it stands over the light. It never lands on an age.
 */
export function hereWords(here: Here, count: number): { x: number; y: number; align: 'left' | 'right' | 'center' } {
  // The road bends beside two lines of words, so its edges are read all along their height.
  const days = [-18, -9, 0, 9, 18].map((dy) => dayAt(here.y + dy));
  const left = Math.min(...days.map((d) => roadMiddle(d) - roadHalfWidth(d))) - 12;
  const right = Math.max(...days.map((d) => roadMiddle(d) + roadHalfWidth(d))) + 12;
  const align = left >= HERE_WIDTH + 12 ? 'right' : right + HERE_WIDTH <= 378 ? 'left' : 'center';
  const side = align === 'left' ? 'right' : 'left';
  let y = align === 'center' ? here.y - 34 : here.y;
  for (let i = 1; i < count; i += 1) {
    const m = milestone(i);
    if (m.side === side && Math.abs(m.y - y) < 34) y = m.y + (here.y >= m.y && align !== 'center' ? 34 : -34);
  }
  // The words also keep clear of the numbers painted on the road.
  let clear = Infinity;
  for (let i = 0; i < count; i += 1) {
    const n = numeral(i);
    if (Math.abs(n.y - y) < 20 + n.size * 0.36) clear = Math.min(clear, n.x - n.size * 0.52 - 8);
  }
  if (align === 'right') return { x: Math.min(left, clear), y, align };
  if (align === 'left') return { x: right, y, align };
  const half = HERE_WIDTH / 2;
  return { x: Math.max(half + 8, Math.min(clear - half, Math.max(edgeAt(y - 18) + half + 8, here.point.x))), y, align };
}

/** The touch area of a chapter: a full-width band of the picture. */
export function band(chapter: number): { top: number; height: number } {
  const [from, to] = [ENDS[chapter]!, ENDS[chapter + 1]!];
  // The nearest one runs to the bottom of the picture.
  const bottom = chapter === 0 ? LIFE_BOTTOM : from;
  return { top: to, height: bottom - to };
}

/** The dashed line down the middle of the road still ahead, from today to the horizon. */
export function ahead(fromY: number): string[] {
  const out: string[] = [];
  // Even along the road, so the dashes crowd together with distance as real ones do.
  for (let day = Math.ceil(dayAt(fromY) / 6) * 6 + 3; day < 230; day += 6) {
    const pts = [day, day + 1.3, day + 2.6].map((d) => roadPoint(d, LANE));
    out.push(`M${pts.map((p) => `${num(p.x)} ${num(p.y)}`).join('L')}`);
  }
  return out;
}

/** "Ages 31 to 40", or "Age 49 and on". */
export const agesOf = (c: Pick<PhaseCard, 'startAge' | 'endAge'>): string => (c.endAge == null ? `Age ${c.startAge} and on` : `Ages ${c.startAge} to ${c.endAge}`);

const TIMES = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
/** "Four letters of your name carry the 1: A, A, A and S." */
export function columnLine(c: NameColumn): string {
  if (c.count === 0) return `No letter of your name carries the ${c.number}.`;
  const word = TIMES[c.count] ?? String(c.count);
  const list = c.letters.length > 1 ? `${c.letters.slice(0, -1).join(', ')} and ${c.letters[c.letters.length - 1]}` : c.letters[0] ?? '';
  return `${word.charAt(0).toUpperCase()}${word.slice(1)} ${c.count === 1 ? 'letter' : 'letters'} of your name ${c.count === 1 ? 'carries' : 'carry'} the ${c.number}: ${list}.`;
}
