/** One plain line under the table says which signs move in sidereal. */
export function compareSummary(diff: readonly string[]): string {
  if (diff.length === 0) return 'All three land in the same sign in sidereal.';
  if (diff.length === 3) return 'All three land in a different sign in sidereal.';
  const names = diff.join(' and ');
  return `Your ${names} ${diff.length === 1 ? 'lands' : 'land'} in a different sign in sidereal.`;
}
