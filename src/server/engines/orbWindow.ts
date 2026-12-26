/**
 * When a slow transit really starts, ends and comes closest. These used to be read off a grid of two-day steps
 * counted from today, so the same transit could end on Feb 3 one day and Feb 2 the next. Here the grid only finds
 * roughly where to look; the moment itself is then solved, so the answer no longer depends on the day it is asked.
 * Pure arithmetic: `orbAt` gives the distance from exact, in degrees, at a Julian day.
 */
export type OrbAt = (jd: number) => number;

/** The furthest a window is followed in either direction, in days. */
const REACH = 1500;

function crossing(orbAt: OrbAt, inside: number, outside: number, maxOrb: number): number {
  let a = inside;
  let b = outside;
  for (let i = 0; i < 40; i += 1) {
    const mid = (a + b) / 2;
    if (orbAt(mid) <= maxOrb) a = mid; else b = mid;
  }
  return (a + b) / 2;
}

/** The unbroken stretch around `jd` where the orb stays within `maxOrb`. */
export function orbWindow(orbAt: OrbAt, jd: number, maxOrb: number, step: number): [number, number] {
  const edge = (dir: 1 | -1): number => {
    let at = jd;
    while (Math.abs(at - jd) < REACH) {
      const next = at + dir * step;
      if (orbAt(next) > maxOrb) return crossing(orbAt, at, next, maxOrb);
      at = next;
    }
    return at;
  };
  return [edge(-1), edge(1)];
}

/** The moment inside a window when the orb is smallest. */
export function closestPass(orbAt: OrbAt, from: number, to: number, step: number): { jd: number; orb: number } {
  let best = from;
  let bestOrb = orbAt(from);
  const consider = (jd: number) => {
    const orb = orbAt(jd);
    if (orb < bestOrb) { best = jd; bestOrb = orb; }
  };
  for (let jd = from + step; jd < to; jd += step) consider(jd);
  consider(to);
  let lo = Math.max(from, best - step);
  let hi = Math.min(to, best + step);
  for (let i = 0; i < 50; i += 1) {
    const a = lo + (hi - lo) / 3;
    const b = hi - (hi - lo) / 3;
    if (orbAt(a) <= orbAt(b)) hi = b; else lo = a;
  }
  consider((lo + hi) / 2);
  return { jd: best, orb: bestOrb };
}
