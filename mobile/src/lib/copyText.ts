/** Small wording helpers shared by screens. Display only. */

/** Ends a sentence with a period unless it already ends in . ! or ?. */
export function withPeriod(text: string): string {
  const t = text.trimEnd();
  if (!t) return t;
  return /[.!?…]$/.test(t) ? t : `${t}.`;
}

/** "1 day" / "3 days": a count with its noun in the right number. */
export function countOf(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

/**
 * "21 Go, 1 Slow and 17 Pause days." The app's signal words, in lamp order; the noun takes the number of
 * the last count, the way the sentence is read aloud.
 */
export function ribbonSummary(go: number, pause: number, slow: number): string {
  return `${go} Go, ${slow} Slow and ${countOf(pause, 'Pause day', 'Pause days')}.`;
}

const SMALL_NUMBERS = ['no', 'one', 'two', 'three'];
const LAMP_WORD = { go: 'Go', slow: 'Slow', pause: 'Pause' } as const;
type LampWord = keyof typeof LAMP_WORD;

/**
 * The lens lamps as a sentence: "All three lenses say Go." / "Two lenses say Go, one says Pause."
 * Order is always Go, Slow, Pause. Empty when there is no lamp.
 */
export function lampTallyText(states: LampWord[]): string {
  const total = states.length;
  if (total === 0) return '';
  const groups = (['go', 'slow', 'pause'] as const)
    .map((s) => ({ s, n: states.filter((x) => x === s).length }))
    .filter((g) => g.n > 0);
  const word = (n: number) => SMALL_NUMBERS[n] ?? String(n);
  if (groups.length === 1) {
    const s = LAMP_WORD[groups[0]!.s];
    if (total === 1) return `The one lens with a reading says ${s}.`;
    return total === 2 ? `Both lenses say ${s}.` : `All ${word(total)} lenses say ${s}.`;
  }
  return groups
    .map((g, i) => {
      const n = word(g.n);
      const verb = g.n === 1 ? 'says' : 'say';
      const head = i === 0 ? `${n.charAt(0).toUpperCase()}${n.slice(1)} ${g.n === 1 ? 'lens' : 'lenses'}` : n;
      return `${head} ${verb} ${LAMP_WORD[g.s]}`;
    })
    .join(', ') + '.';
}

/** A Personal Day number as the app writes it everywhere: master numbers keep their root, so 11 is "11/2". */
export function personalNumber(n: number): string {
  if (n === 11) return '11/2';
  if (n === 22) return '22/4';
  if (n === 33) return '33/6';
  return String(n);
}

/** Splits a paragraph after its first sentence: ["Let your Sacral Authority lead.", "the rest"]. */
export function firstSentence(text: string): [string, string] {
  const m = /^(.+?[.!?])(\s+|$)/.exec(text.trim());
  if (!m) return [text.trim(), ''];
  return [m[1]!, text.trim().slice(m[0].length)];
}
