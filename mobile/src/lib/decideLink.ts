import type { ActiveSeason } from './timelineTypes';
import { aspectVerb, bodyName, natalName } from './skyText';

/**
 * The link from a transit on the Timeline to Decide. It carries the transit so the Stoplight check can show it as
 * timing to weigh. It never picks an answer: today's signal comes from the whole sky, and the Authority decides.
 * Plain functions with no React, so they can be tested without a phone.
 */
export type Transit = Pick<ActiveSeason, 'body' | 'natal' | 'aspect' | 'nature' | 'windowEnd'>;

const BODIES = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
const NATAL = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'ascendant', 'midheaven'];
const ASPECTS = ['conjunction', 'sextile', 'square', 'trine', 'opposition'];
/** The same words Timeline puts on the card this link sits on. */
const TIMING: Record<Transit['nature'], string> = { flow: 'Easy', friction: 'Friction', neutral: 'Neutral' };

export const DECIDE_PARAMS = ['transit', 'natal', 'aspect', 'nature', 'until', 't'] as const;
export type DecideParams = Partial<Record<(typeof DECIDE_PARAMS)[number], string>>;

export function decideParams(s: Transit): Record<string, string> {
  return { transit: s.body, natal: s.natal, aspect: s.aspect, nature: s.nature, until: s.windowEnd.slice(0, 10) };
}

/** The transit a link carried, or null when any part of it is missing or unknown. */
export function readTransit(p: DecideParams): Transit | null {
  const { transit, natal, aspect, nature, until } = p;
  if (!transit || !natal || !aspect || !nature || !until) return null;
  if (!BODIES.includes(transit) || !NATAL.includes(natal) || !ASPECTS.includes(aspect) || !(nature in TIMING)) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(until)) return null;
  return { body: transit, natal, aspect, nature, windowEnd: until } as Transit;
}

export interface CameFrom { kind: Transit['nature']; title: string; line: string }

/** What Decide says about the transit someone came from. Null once it is over, in case the app stayed open. */
export function cameFrom(t: Transit, today: string): CameFrom | null {
  if (t.windowEnd < today) return null;
  const [y, m, d] = t.windowEnd.split('-').map(Number) as [number, number, number];
  const far = Math.abs(Date.parse(t.windowEnd) - Date.parse(today)) > 182 * 86_400_000;
  const until = new Date(y, m - 1, d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', ...(far ? { year: 'numeric' } : {}) });
  return {
    kind: t.nature,
    title: `You came from: ${bodyName(t.body)} ${aspectVerb(t.aspect)} your ${natalName(t.natal)}`,
    line: `${TIMING[t.nature]}, until ${until}. This is timing to weigh, not your answer. Your Authority decides.`,
  };
}
