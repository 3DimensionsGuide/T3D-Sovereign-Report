/**
 * The Definition passage for the app's Vehicle reading. The full passage describes both kinds of split (a missing
 * gate and a missing channel); when the reader's own gaps are shown just below it, that general comparison is cut
 * so the card says the reader's case once.
 */
export function definitionMeaningForReader(meaning: string | undefined, hasBridges: boolean): string | undefined {
  if (!meaning || !hasBridges) return meaning;
  return meaning.replace(/\s*Two people can experience this differently[^]*?what you need\.\s*/, ' ').replace(/\s+/g, ' ').replace('Either way, knowing', 'Knowing').trim();
}
