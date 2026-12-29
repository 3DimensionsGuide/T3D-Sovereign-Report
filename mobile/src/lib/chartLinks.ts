import type { WheelAspect, WheelBody, WheelPoint } from '../charts/chartTypes';

/**
 * Links from Readings and Timeline to one part of My Chart: a Center on the bodygraph, or a planet or a transit's
 * line on the wheel. Plain functions with no React, so they can be tested without a phone.
 */
export type ChartAsk =
  | { t: string; view: 'overview' | 'bodygraph' | 'wheel' | 'road' }
  | { t: string; view: 'bodygraph'; center: string }
  | { t: string; view: 'wheel'; point: WheelPoint; zodiac: 'tropical' | 'sidereal'; contact?: Contact };

export interface Contact { transit: WheelBody; natal: WheelPoint; aspect: WheelAspect }

const CENTERS = ['head', 'ajna', 'throat', 'g_center', 'heart', 'solar_plexus', 'sacral', 'spleen', 'root'];
const BODIES = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto', 'northNode'];
const POINTS = [...BODIES, 'ascendant', 'midheaven'];
const ASPECTS = ['conjunction', 'sextile', 'square', 'trine', 'opposition'];

type Params = Partial<Record<'view' | 'center' | 'point' | 'zodiac' | 'transit' | 'aspect' | 't', string>>;

export const isWheelPoint = (key: string): key is WheelPoint => POINTS.includes(key);
export const isCenter = (key: string): boolean => CENTERS.includes(key);

/** What a link asked My Chart to show. Anything it does not know is left out, so a bad link still opens the page. */
export function readAsk(p: Params): ChartAsk | null {
  const t = p.t ?? '';
  if (p.view === 'bodygraph' && p.center && isCenter(p.center)) return { t, view: 'bodygraph', center: p.center };
  if (p.view === 'wheel' && p.point && isWheelPoint(p.point)) {
    const contact = p.transit && p.aspect && BODIES.includes(p.transit) && ASPECTS.includes(p.aspect)
      ? { transit: p.transit as WheelBody, natal: p.point, aspect: p.aspect as WheelAspect }
      : undefined;
    return { t, view: 'wheel', point: p.point, zodiac: p.zodiac === 'sidereal' ? 'sidereal' : 'tropical', contact };
  }
  if (p.view === 'bodygraph' || p.view === 'wheel' || p.view === 'road') return { t, view: p.view };
  return null;
}

/** True while a transit is touching the chart today, so its line can be drawn from today's sky. Days are YYYY-MM-DD. */
export function inEffect(windowStart: string | undefined, windowEnd: string | undefined, today: string): boolean {
  return !!windowStart && !!windowEnd && windowStart.slice(0, 10) <= today && windowEnd.slice(0, 10) >= today;
}
