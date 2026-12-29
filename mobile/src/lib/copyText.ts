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

/** Splits text into sentences at a full stop, question or exclamation mark followed by a capital or a quote. */
export function sentences(text: string): string[] {
  // No lookbehind, which older JavaScript engines on phones do not support.
  const t = text.trim();
  const out: string[] = [];
  const re = /[.!?]["”’)]?\s+(?=["“'‘A-Z0-9])/g;
  let start = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(t))) {
    out.push(t.slice(start, m.index + m[0].trimEnd().length));
    start = m.index + m[0].length;
  }
  out.push(t.slice(start));
  return out.filter(Boolean);
}

/**
 * The summary on a closed card: whole sentences that fit, never a word cut in half. The first sentence,
 * plus the second when both are short. A first sentence too long for a summary falls back to the
 * shortest clause-ending cut.
 */
export function summaryLine(text: string, max = 140): string {
  const all = sentences(text);
  const first = all[0] ?? text.trim();
  if (first.length > max) {
    const cut = first.slice(0, max);
    const at = Math.max(cut.lastIndexOf(', '), cut.lastIndexOf('; '), cut.lastIndexOf(': '));
    return at > max * 0.5 ? `${cut.slice(0, at)}…` : `${cut.slice(0, cut.lastIndexOf(' '))}…`;
  }
  const second = all[1];
  return second && first.length + second.length + 1 <= max ? `${first} ${second}` : first;
}

/**
 * A long passage as a lead sentence and short paragraphs (two sentences each), so it reads in steps
 * instead of as one wall. Short text comes back as a single paragraph with no lead.
 */
export function readableParagraphs(text: string, longAt = 300): { lead: string | null; paragraphs: string[] } {
  const clean = text.trim();
  if (clean.length < longAt) return { lead: null, paragraphs: [clean] };
  const [lead, ...rest] = sentences(clean);
  const paragraphs: string[] = [];
  for (let i = 0; i < rest.length; i += 2) paragraphs.push(rest.slice(i, i + 2).join(' '));
  return { lead: lead ?? null, paragraphs };
}

/**
 * Keeps the last two words of a large line together, so it never ends on one short word by itself. Left alone when
 * the pair would be long, because it could then overflow a narrow screen.
 */
export function keepEnd(text: string): string {
  const at = text.trimEnd().lastIndexOf(' ');
  const before = text.lastIndexOf(' ', at - 1);
  return at > 0 && text.length - before <= 18 ? `${text.slice(0, at)}\u00A0${text.slice(at + 1)}` : text;
}

/** The opening of a card: its first sentence on its own, unless that sentence is long enough to be a paragraph itself. */
export function openingParagraphs(text: string, longest = 190): { lead: string | null; paragraphs: string[] } {
  const [first = '', ...rest] = sentences(text.trim());
  if (!first || first.length > longest) return readableParagraphs(text);
  const paragraphs: string[] = [];
  for (let i = 0; i < rest.length; i += 2) paragraphs.push(rest.slice(i, i + 2).join(' '));
  return { lead: first, paragraphs };
}

/**
 * Typographer's quotes for text that arrives with straight ones: "word" becomes “word” and it's becomes it’s.
 */
export function curlyQuotes(text: string): string {
  return text
    .replace(/(^|[\s(\[—-])"/g, '$1“')
    .replace(/"/g, '”')
    .replace(/(^|[\s(\[—-])'/g, '$1‘')
    .replace(/'/g, '’');
}

/** A clock time with an ordinary space before AM/PM. iOS puts a narrow space there, which reads as "9:51PM". */
export function clockTime(date: Date, locale?: string): string {
  return date.toLocaleTimeString(locale, { hour: 'numeric', minute: '2-digit' }).replace(/[  ]/g, ' ');
}

/**
 * A readable name for a birth time zone, such as "Pacific Time" for America/Los_Angeles, falling back to the
 * zone's own id if the phone cannot name it.
 */
export function zoneName(timezone: string, at: Date = new Date()): string {
  try {
    const part = new Intl.DateTimeFormat('en-US', { timeZone: timezone, timeZoneName: 'longGeneric' })
      .formatToParts(at)
      .find((p) => p.type === 'timeZoneName');
    if (part && !/^GMT/.test(part.value)) return part.value;
  } catch {
    // An unknown zone or an older Intl: use the id below.
  }
  return timezone.replace(/_/g, ' ');
}

/** The lunar nodes move backwards almost all the time, so "retrograde" on a node says nothing. */
export function showRetro(body: string, retrograde: boolean | undefined): boolean {
  return Boolean(retrograde) && body !== 'northNode';
}

/** A planet's place in a list: "24°15' Aquarius · House 4 · retrograde". The word, not ℞, which iOS draws in a fallback font. */
export function placementLine(body: string, formatted: string, house: number, retrograde: boolean | undefined): string {
  return `${formatted} · House ${house}${showRetro(body, retrograde) ? ' · retrograde' : ''}`;
}

/** Whole-sign house of a longitude: the rising sign is house 1, the next sign house 2, and so on. */
export function wholeSignHouse(longitude: number, ascendant: number): number {
  const sign = (l: number) => Math.floor((((l % 360) + 360) % 360) / 30);
  return ((sign(longitude) - sign(ascendant) + 12) % 12) + 1;
}

/** Aspects as they are said aloud: "Sun opposite Moon", "Uranus conjunct Neptune". */
export const ASPECT_VERB: Record<'conjunction' | 'sextile' | 'square' | 'trine' | 'opposition', string> = {
  conjunction: 'conjunct', sextile: 'sextile', square: 'square', trine: 'trine', opposition: 'opposite',
};

/** A related-term chip's label. House chips say "House 2", not the house's full title. */
export function chipTitle(id: string, title: string): string {
  return /^astro:house:\d+$/.test(id) ? title.split(':')[0]!.trim() : title;
}

/** A channel's gates written low to high, "20–34", the same way on the server's sheets. */
export function channelSpan(gates: readonly number[]): string {
  return `${Math.min(...gates)}–${Math.max(...gates)}`;
}
