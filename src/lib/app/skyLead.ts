/**
 * Which sky contact leads the Stoplight. Founder rule: a brief Moon contact does not override a slower
 * planet's contact, but it is acknowledged. The Moon moves about 13° a day, so its contacts pass within
 * hours. When the Moon is the only contact, it still leads.
 */

import { buildTransitCard, type TransitCardInput } from '@/lib/app/transitCard';

type Hit = TransitCardInput;

const NATURE_PHRASE = { flow: 'an easy current', friction: 'some friction', neutral: 'a blend' } as const;

/** The lead contact, and the closer Moon contact it was chosen over (or null). */
export function pickLead<T extends Hit>(transits: readonly T[]): { lead: T | null; moon: T | null } {
  const first = transits[0] ?? null;
  const lead = transits.find((t) => t.transiting !== 'moon') ?? first;
  const moon = first && first.transiting === 'moon' && lead !== first ? first : null;
  return { lead, moon };
}

/** "The Moon also trines your Moon: an easy current that passes within the day." */
export function moonNote(moon: Hit | null): string | null {
  if (!moon) return null;
  const title = buildTransitCard(moon, { type: null, authority: null }).title;
  return `The Moon also ${title.replace(/^Moon /, '')}: ${NATURE_PHRASE[moon.nature]} that passes within the day.`;
}

/** The card input for a sky hit (the engine's hit carries extra fields the card does not need). */
export function cardInput(hit: Hit): Hit {
  return {
    transiting: hit.transiting, natal: hit.natal, aspect: hit.aspect, nature: hit.nature,
    orb: hit.orb, peak: hit.peak, applying: hit.applying,
  };
}
