/**
 * The tropical Sun sign of a saved chart. Saved results hold the whole wheel (astrology.tropical.sun). The flatter
 * `tropicalSun` is only the shape of the calculator's answer, so reading that off a saved chart finds nothing.
 */
export function sunSignOf(results: unknown): string | null {
  const astrology = (results as { astrology?: { tropical?: { sun?: { sign?: unknown } } } } | null)?.astrology;
  const sign = astrology?.tropical?.sun?.sign;
  return typeof sign === 'string' && sign ? sign : null;
}
