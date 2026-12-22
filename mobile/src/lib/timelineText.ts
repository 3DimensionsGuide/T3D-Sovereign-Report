/** Pure wording helpers for the Timeline tab, kept apart from the screen so tests can run them. */

function parseDay(isoDay: string): Date {
  const [y, m, d] = isoDay.split('-').map(Number) as [number, number, number];
  return new Date(y, m - 1, d);
}

function localKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Each phase gets its own Moon: ● New, ☽ First Quarter, ○ Full, ☾ Third Quarter. */
export function lunationGlyph(title: string): string {
  if (/new moon/i.test(title)) return '●';
  if (/full moon/i.test(title)) return '○';
  if (/(third|last) quarter/i.test(title)) return '☾';
  return '☽';
}

const SIX_MONTHS = 182 * 86_400_000;

function isFar(isoDay: string, now: Date): boolean {
  return Math.abs(parseDay(isoDay).getTime() - now.getTime()) > SIX_MONTHS;
}

function monthDay(isoDay: string): string {
  return parseDay(isoDay).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/** "Mar 8", or "Mar 8, 2028" once the day is more than six months from today. */
export function datedNear(isoDay: string, now: Date): string {
  return isFar(isoDay, now) ? `${monthDay(isoDay)}, ${isoDay.slice(0, 4)}` : monthDay(isoDay);
}

/** "Oct 14 to Feb 3", or "Dec 5, 2026 to Mar 8, 2029": if either end needs its year, both get one. */
export function datedRange(start: string, end: string, now: Date): string {
  if (isFar(start, now) || isFar(end, now)) return `${monthDay(start)}, ${start.slice(0, 4)} to ${monthDay(end)}, ${end.slice(0, 4)}`;
  return `${monthDay(start)} to ${monthDay(end)}`;
}

function andList(items: string[]): string {
  return items.length <= 1 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

/** "Jan 21 and Feb 2", or grouped by year once any date is far off: "Mar 19 and Jun 29, 2027; Jan 21 and Sep 18, 2028". */
export function datedList(days: readonly string[], now: Date): string {
  if (!days.some((d) => isFar(d, now))) return andList(days.map(monthDay));
  const years = [...new Set(days.map((d) => d.slice(0, 4)))];
  return years.map((y) => `${andList(days.filter((d) => d.startsWith(y)).map(monthDay))}, ${y}`).join('; ');
}

/** The exact passes still ahead ("Next exact Jan 24"), the last one if all have gone, or the closest pass. */
export function seasonReach(exactAt: readonly string[], closest: { orb: number; at: string }, now: Date): string {
  const today = localKey(now);
  const days = [...exactAt].map((a) => localKey(new Date(a))).sort();
  const ahead = days.filter((d) => d >= today);
  if (ahead.length > 0) return `${ahead.length < days.length ? 'Next exact' : 'Exact'} ${datedList(ahead, now)}`;
  if (days.length > 0) return `Was exact ${datedNear(days[days.length - 1]!, now)}`;
  return `Closest ${closest.orb.toFixed(1)}° on ${datedNear(localKey(new Date(closest.at)), now)}`;
}
