import type { DayEntry } from '../store/usePracticeStore';

/**
 * The glass at the top of My week: seven rods, one for each day, each filling by a third for every check-in. Warm
 * white light, not the lens shapes, because the check-ins are parts of a day and not the three lenses. The numbers
 * match the pictures in assets/images/week; change both together or neither. Plain, with no React.
 */
export const DAYS = 7;
export const THIRDS = [1, 2, 3] as const;

/** One rod's picture with its glow, which overlaps its neighbors, in points on a phone 390 points wide, and the middle of each rod. */
export const ROD = { top: 60, width: 104, height: 240 } as const;
export const ROD_CENTER: readonly number[] = [42.7, 93.2, 144, 194.5, 245.3, 296, 346.3];

export interface Week {
  /** Check-ins done on each day, 0 to 3. */
  fills: number[];
  /** Today's place in the week, or null before it starts and after it ends. */
  today: number | null;
}

const dayNumber = (d: string): number => {
  const [y, m, day] = d.split('-').map(Number) as [number, number, number];
  return Date.UTC(y, m - 1, day) / 86_400_000;
};
const dayAfter = (d: string, n: number): string => new Date((dayNumber(d) + n) * 86_400_000).toISOString().slice(0, 10);

/** Days are YYYY-MM-DD in the person's own calendar. */
export function weekOf(startedOn: string | null, entries: Record<string, Pick<DayEntry, 'done'>>, today: string): Week {
  if (!startedOn) return { fills: Array(DAYS).fill(0) as number[], today: null };
  const index = Math.max(0, dayNumber(today) - dayNumber(startedOn));
  return {
    fills: Array.from({ length: DAYS }, (_, i) => entries[dayAfter(startedOn, i)]?.done.filter(Boolean).length ?? 0),
    today: index < DAYS ? index : null,
  };
}

/** The week in words, for a screen reader. Days still to come are left out. */
export function spokenWeek({ fills, today }: Week): string {
  const last = today ?? DAYS - 1;
  if (today === null && fills.every((n) => n === 0)) return 'Seven days. Not started yet.';
  const days = fills.slice(0, last + 1).map((n, i) => `Day ${i + 1}${i === today ? ', today' : ''}: ${n === 3 ? 'complete' : `${n} of 3 check-ins`}.`);
  return `Your week. ${days.join(' ')}`;
}
