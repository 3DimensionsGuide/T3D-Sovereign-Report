/**
 * The one line each Type and each Sun sign opens with, and how a Life Path is written.
 * The app carries the same words in mobile/src/lib/opener.ts; tests/app/siteResults.test.ts keeps the two alike.
 */

export const TYPE_LINE: Readonly<Record<string, string>> = {
  Generator: 'Wait for life to offer something.',
  'Manifesting Generator': 'Respond first. Move once it\'s clear.',
  Projector: 'Invited, your clarity transforms things.',
  Manifestor: 'Get clear. Inform. Then move.',
  Reflector: 'Give it a full lunar cycle.',
};

export const SIGN_LINE: Readonly<Record<string, string>> = {
  Aries: 'Toward the courage to begin.',
  Taurus: 'Toward what endures.',
  Gemini: 'Toward connecting ideas and people.',
  Cancer: 'Toward belonging and protection.',
  Leo: 'Toward self-expression that warms others.',
  Virgo: 'Toward making things work better.',
  Libra: 'Toward balance, relationship and aesthetic intelligence.',
  Scorpio: 'Toward depth and truth.',
  Sagittarius: 'Toward meaning and the next horizon.',
  Capricorn: 'Toward mastery and the long game.',
  Aquarius: 'Toward collective intelligence and the future.',
  Pisces: 'Toward depth and imagination.',
};

/** "Life Path 14/5". The sum before the last step is left off if it does not end at the number itself. */
export function lifePathLabel(lifePath: number, display: string | null | undefined): string {
  const fits = !!display && Number(display.split('/').pop()) === lifePath;
  return `Life Path ${fits ? display : lifePath}`;
}

/** The first sentence of a reading. */
export function firstSentence(text: string): string {
  return /^(.+?[.!?])(\s+|$)/.exec(text.trim())?.[1] ?? text.trim();
}
