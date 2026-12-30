/**
 * Small wording and sizing rules used by the report pages. Kept apart from the pages themselves so they can be
 * tested without loading the PDF package, which plain `tsx` cannot do (see scripts/sample-report.ts).
 */

/** 56 pt suits most names. A long one steps down so it stays inside the gold frame. */
export function coverNameSize(name: string): number {
  const longest = Math.max(...name.split(/\s+/).map((w) => w.length), 1);
  return longest <= 14 ? 56 : Math.max(26, Math.floor((56 * 14) / longest));
}

/** As many whole comma-separated phrases as fit, so the card never stops mid-word. */
export function wholePhrases(text: string, max: number): string {
  if (text.length <= max) return text;
  const parts = text.split(', ');
  let out = parts[0]!;
  for (const p of parts.slice(1)) {
    if (`${out}, ${p}`.length > max) break;
    out = `${out}, ${p}`;
  }
  return out;
}

export type Element = 'Fire' | 'Earth' | 'Air' | 'Water';

/** The element with the most placements, or null when two or more share the lead: a tie is not a dominant element. */
export function leadingElement(count: Record<Element, number>): Element | null {
  const ranked = (Object.entries(count) as [Element, number][]).sort((a, b) => b[1] - a[1]);
  return ranked[0]![1] > ranked[1]![1] ? ranked[0]![0] : null;
}

export function elementInsight(trop: Element | null, sid: Element | null): string {
  if (trop && trop === sid) return `${trop} leads in both lenses: the same elemental quality, whichever sky you read by.`;
  if (trop && sid) return `${trop} leads in the Tropical lens and ${sid} in the Sidereal: two angles on the same person's elemental range.`;
  if (trop) return `${trop} leads in the Tropical lens. In the Sidereal lens no single element does.`;
  if (sid) return `${sid} leads in the Sidereal lens. In the Tropical lens no single element does.`;
  return 'No single element leads in either lens. Your range is spread out, so no one mood or pace speaks for all of you.';
}
