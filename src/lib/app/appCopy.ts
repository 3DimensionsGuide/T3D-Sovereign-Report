/**
 * Small wording adjustments for passages the app shares with the Sovereign Report. The report keeps its
 * own wording; these change only what the app shows.
 */

/**
 * The app's house style leaves out the comma before "and" in a list ("Sun, Moon and Rising"). Only the
 * named lists the reading intros use are changed, so a comma that joins two clauses is never touched.
 */
const LISTS: ReadonlyArray<readonly [string, string]> = [
  ['Sun, Moon, and Rising', 'Sun, Moon and Rising'],
  ['Mercury, Venus, and Mars', 'Mercury, Venus and Mars'],
  ['Uranus, Neptune, and Pluto', 'Uranus, Neptune and Pluto'],
  ['Destiny, Soul Urge, and Personality', 'Destiny, Soul Urge and Personality'],
  ['Digestion, Environment, Perspective, and Motivation', 'Digestion, Environment, Perspective and Motivation'],
];

export function appCommas(text: string): string {
  return LISTS.reduce((t, [from, to]) => t.split(from).join(to), text);
}

/** The report's Karmic Lessons passage opens like an instruction to a numerologist; the app opens on what it is. */
export function karmicLessonsNote(text: string): string {
  return text.replace(
    /^Run the same letter-to-number conversion across your full birth name, but look this time at what's absent rather than what repeats\./,
    'This comes from the same letter count, but looks at what is missing instead of what repeats.',
  );
}
