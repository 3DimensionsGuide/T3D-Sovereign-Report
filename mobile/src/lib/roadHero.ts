import { datedNear } from './timelineText';
import type { ActiveSeason } from './timelineTypes';

/**
 * The night road at the top of the Timeline. The picture is an empty road; this file knows its exact shape, so
 * each slow transit can be drawn on it as a trail of light that ends on the day the transit ends. Plain
 * arithmetic with no React, so it can be tested without a phone. All sizes are on a page 390 points wide.
 */
export const ROAD_WIDTH = 390;
export const ROAD_HEIGHT = 735;
/** Where the card naming the chosen trail starts. High enough that its link shows above the tab bar too. */
export const ROAD_CARD_TOP = 594;
/** The most trails drawn at once; more than this and they run into each other. */
export const MAX_TRAILS = 5;
/** Days ahead shown on the road. A transit that ends later runs on over the horizon. */
export const ROAD_DAYS = 60;

const HORIZON = 196;
const NEAR = 720;
const DEPTH = 30;
const HALF_WIDTH = 232;
/** A little behind today, so trails run off the bottom of the picture. */
const START = -6;
/** Past this the road is too thin to see. */
const FAR = 420;

export interface Point { x: number; y: number }

const shrink = (day: number) => DEPTH / (day + DEPTH);

/** How high up the picture a day sits: today is at the bottom, and later days crowd toward the horizon. */
export const roadY = (day: number): number => HORIZON + (NEAR - HORIZON) * shrink(day);

/** The middle of the road on a day. It must match the picture, so change both together or neither. */
export function roadMiddle(day: number): number {
  const w = shrink(day);
  return 195 + (118 * Math.sin(day / 24 - 0.25) + 29) * w * (1 - Math.exp(-Math.max(day + 6, 0) / 11))
    + 62 * (1 - w) * Math.sin(day / 38);
}

export const roadHalfWidth = (day: number): number => HALF_WIDTH * shrink(day);

/** A place on the road: `across` runs from -1 (left edge) to 1 (right edge). */
export const roadPoint = (day: number, across: number): Point => ({
  x: roadMiddle(day) + across * roadHalfWidth(day), y: roadY(day),
});

/** How far before its end a trail starts to narrow, as a share of the road's scale there. */
const TAPER = 0.05;

/**
 * The days to sample so a ribbon looks smooth. Up to the last day shown they are spaced evenly up the picture; past
 * it the road winds quickly in very little height, so the samples follow the days instead. The last stretch gets a
 * few more, so the end is round.
 */
function samples(end: number): number[] {
  const near = Math.min(end, ROAD_DAYS);
  const from = shrink(START);
  const to = shrink(near);
  const bend = to * (1 + TAPER);
  const day = (w: number) => DEPTH / w - DEPTH;
  const n = 40;
  const out = Array.from({ length: n + 1 }, (_, i) => day(from + ((bend - from) * i) / n));
  for (let i = 1; i <= 6; i += 1) out.push(day(bend + ((to - bend) * i) / 6));
  for (let d = ROAD_DAYS + 6; d <= Math.min(end, FAR); d += 6) out.push(d);
  return out;
}

const num = (n: number) => n.toFixed(1);

/** A strip painted along the road from just behind today to `end`, as an SVG path. Its end is rounded. */
export function ribbon(across: number, width: number, end: number): string {
  const days = samples(end);
  const last = shrink(Math.min(end, ROAD_DAYS));
  const side = (d: number) => days.map((day) => {
    const left = end > ROAD_DAYS ? 1 : Math.min(1, Math.max(0, (shrink(day) / last - 1) / TAPER));
    return roadPoint(day, across + d * Math.sqrt(left));
  });
  const pts = [...side(-width / 2), ...side(width / 2).reverse()];
  return `M${pts.map((p) => `${num(p.x)} ${num(p.y)}`).join('L')}Z`;
}

export interface Box { x: number; y: number; width: number; height: number }

/** The part of the picture a trail and its glow take up, so a layer can be no bigger than it needs to be. */
export function trailBox(trail: Trail): Box {
  const pts = samples(trail.beyond ? FAR : Math.max(trail.end, 0.5)).flatMap((d) => [roadPoint(d, trail.across - 0.25), roadPoint(d, trail.across + 0.25)]);
  const x0 = Math.max(0, Math.floor(Math.min(...pts.map((p) => p.x))));
  const x1 = Math.min(ROAD_WIDTH, Math.ceil(Math.max(...pts.map((p) => p.x))));
  const y0 = Math.floor(Math.min(...pts.map((p) => p.y))) - 16;
  return { x: x0, y: y0, width: Math.max(1, x1 - x0), height: ROAD_HEIGHT - y0 };
}

/** A thin line right across the road, for the first of a month. */
export function crossLine(day: number): string {
  const [a, b] = [roadPoint(day, -0.93), roadPoint(day, 0.93)];
  return `M${num(a.x)} ${num(a.y)}L${num(b.x)} ${num(b.y)}`;
}

function dayStart(iso: string): number {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number) as [number, number, number];
  return Date.UTC(y, m - 1, d);
}

/** Whole calendar days from one day to another. */
export const daysBetween = (from: string, to: string): number => Math.round((dayStart(to) - dayStart(from)) / 86_400_000);

export interface MonthMark { label: string; day: number }

/** The first of each month on the road. One right under the reader's feet is left out. */
export function monthMarks(today: string): MonthMark[] {
  const [y, m] = today.split('-').map(Number) as [number, number];
  const out: MonthMark[] = [];
  for (let k = 0; k < 4; k += 1) {
    const first = new Date(Date.UTC(y, m + k, 1));
    const day = daysBetween(today, first.toISOString());
    if (day >= 4 && day <= ROAD_DAYS) {
      out.push({ day, label: first.toLocaleDateString(undefined, { month: 'short', timeZone: 'UTC' }) });
    }
  }
  return out;
}

export interface Trail {
  /** The same transit keeps the same key when the list is refreshed. */
  key: string;
  /** Its place in the list of transits it was made from. */
  index: number;
  nature: ActiveSeason['nature'];
  across: number;
  /** Days from today to its last day. */
  end: number;
  /** True when it carries on past the days on the road. */
  beyond: boolean;
  tip: Point;
  label: string;
}

const SIDE: Record<ActiveSeason['nature'], number> = { friction: 0, neutral: 1, flow: 2 };

/**
 * One lane for each transit: Pause on the left, Go on the right, as traffic is. The tightest few are drawn, since
 * the list comes sorted that way.
 */
export function trailsFor(seasons: readonly ActiveSeason[], today: string): Trail[] {
  const now = new Date(dayStart(today) + 12 * 3_600_000);
  const lanes = seasons
    .map((s, index) => ({ s, index, end: daysBetween(today, s.windowEnd) }))
    .filter((l) => l.end >= 0)
    .slice(0, MAX_TRAILS)
    .sort((a, b) => SIDE[a.s.nature] - SIDE[b.s.nature] || a.index - b.index);
  const spread = lanes.length > 3 ? 0.7 : 0.55;
  return lanes.map(({ s, index, end }, i) => {
    const across = lanes.length === 1 ? 0 : -spread + (2 * spread * i) / (lanes.length - 1);
    const beyond = end > ROAD_DAYS;
    return {
      key: `${s.body}-${s.natal}-${s.aspect}`, index, nature: s.nature, across, end, beyond,
      tip: roadPoint(beyond ? 150 : end, across),
      label: datedNear(s.windowEnd.slice(0, 10), now),
    };
  });
}

/** The trail to name: the one picked, or else the tightest transit on the road. */
export function chosenTrail(trails: readonly Trail[], picked: string | null): Trail | undefined {
  return trails.find((t) => t.key === picked) ?? [...trails].sort((a, b) => a.index - b.index)[0];
}

export interface TipLabel { index: number; text: string; x: number; y: number }

const LABEL_HEIGHT = 18;
const labelWidth = (text: string) => text.length * 7 + 8;

/** Slides a label sideways off any longer trail that passes behind it, as far as a small nudge can. */
function clearOfTrails(x: number, y: number, half: number, own: Trail, trails: readonly Trail[]): number {
  const day = dayAt(y + LABEL_HEIGHT / 2);
  let nudge = 0;
  for (const t of trails) {
    if (t === own || t.end <= day) continue;
    const gap = x - roadPoint(day, t.across).x;
    const need = half + roadHalfWidth(day) * 0.09 - 2;
    if (Math.abs(gap) < need) nudge += Math.sign(gap || 1) * (need - Math.abs(gap));
  }
  return x + Math.max(-18, Math.min(18, nudge));
}

/**
 * The end date above each trail. The chosen trail is always labelled; any other whose label would print on top of
 * one already placed goes without, and its date shows when it is chosen.
 */
export function tipLabels(trails: readonly Trail[], chosen: number): TipLabel[] {
  const order = [...trails].sort((a, b) => Number(b.index === chosen) - Number(a.index === chosen));
  const placed: TipLabel[] = [];
  for (const t of order) {
    const half = labelWidth(t.label) / 2;
    // Above the tip, and never under the card.
    const y = Math.min(t.tip.y - 25, ROAD_CARD_TOP - 26);
    const wanted = t.beyond ? t.tip.x + half + 14 : clearOfTrails(t.tip.x, y, half, t, trails);
    const x = Math.min(ROAD_WIDTH - 12 - half, Math.max(12 + half, wanted));
    const clear = placed.every((p) => Math.abs(p.x - x) >= labelWidth(p.text) / 2 + half || Math.abs(p.y - y) >= LABEL_HEIGHT);
    if (clear) placed.push({ index: t.index, text: t.label, x, y });
  }
  return placed;
}

export interface MonthLabel { text: string; x: number; y: number }

/** The day whose line is this high up the picture. */
export const dayAt = (y: number): number => (DEPTH * (NEAR - HORIZON)) / (y - HORIZON) - DEPTH;

/** The road's outer edge beside a label, on one side (-1 left, 1 right), taking the widest point of the label's height. */
function roadside(y: number, side: -1 | 1): number {
  const xs = [0, LABEL_HEIGHT / 2, LABEL_HEIGHT].map((d) => roadPoint(dayAt(y + d), side).x);
  return side < 0 ? Math.min(...xs) : Math.max(...xs);
}

/**
 * Month names stand beside the road at the end of their line, like a road sign, so no trail can cover them. On the left
 * when there is room, or else on the right. One with no room on either side, or under a trail's date, is left out.
 */
export function monthLabels(months: readonly MonthMark[], tips: readonly TipLabel[]): MonthLabel[] {
  return months.flatMap((m) => {
    const y = roadY(m.day) - LABEL_HEIGHT / 2;
    if (y > ROAD_CARD_TOP - LABEL_HEIGHT) return [];
    const width = labelWidth(m.label);
    const fits = (x: number) => x >= 12 && x + width <= ROAD_WIDTH - 12
      && tips.every((t) => Math.abs(t.y - y) >= LABEL_HEIGHT || Math.abs(t.x - (x + width / 2)) >= (labelWidth(t.text) + width) / 2);
    const x = [roadside(y, -1) - 6 - width, roadside(y, 1) + 10].find(fits);
    return x === undefined ? [] : [{ text: m.label, x, y }];
  });
}
