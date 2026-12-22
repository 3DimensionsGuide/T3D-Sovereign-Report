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

/** "Mar 8", or "Mar 8, 2028" once the day is more than six months from today, so a long transit's dates read in order. */
export function datedNear(isoDay: string, now: Date): string {
  const d = parseDay(isoDay);
  const far = Math.abs(d.getTime() - now.getTime()) > 182 * 86_400_000;
  return d.toLocaleDateString(undefined, far ? { month: 'short', day: 'numeric', year: 'numeric' } : { month: 'short', day: 'numeric' });
}

/** The exact passes still ahead ("Next exact Jan 24"), the last one if all have gone, or the closest pass. */
export function seasonReach(exactAt: readonly string[], closest: { orb: number; at: string }, now: Date): string {
  const today = localKey(now);
  const days = [...exactAt].map((a) => localKey(new Date(a))).sort();
  const ahead = days.filter((d) => d >= today);
  if (ahead.length > 0) return `${ahead.length < days.length ? 'Next exact' : 'Exact'} ${ahead.map((d) => datedNear(d, now)).join(', ')}`;
  if (days.length > 0) return `Was exact ${datedNear(days[days.length - 1]!, now)}`;
  return `Closest ${closest.orb.toFixed(1)}° on ${datedNear(localKey(new Date(closest.at)), now)}`;
}
