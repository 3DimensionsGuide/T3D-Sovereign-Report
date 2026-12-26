/**
 * Today's Stoplight for the Decide flow, worked out exactly as the Today tab works it out: the tightest
 * sky contact to the person's chart, read through the same lamp rule. Practice shows it and pre-selects it,
 * so the person reads the real signal instead of guessing it. They can still change it.
 */

import { stoplightLamp } from '@/lib/app/signal';
import { buildTransitCard } from '@/lib/app/transitCard';
import { cardInput, moonNote, pickLead } from '@/lib/app/skyLead';
import type { DailySkyResult } from '@/server/engines/dailySky';

export type LightChoice = 'green' | 'yellow' | 'red';

export interface TodayLight {
  choice: LightChoice;
  /** The same one-line reason the Today tab shows under its Stoplight lamp. */
  reason: string;
}

const CHOICE = { go: 'green', slow: 'yellow', pause: 'red' } as const;

export function todayLight(sky: Pick<DailySkyResult, 'transits'>): TodayLight {
  // Same lead as the Today tab: a brief Moon contact does not override a slower planet's contact.
  const { lead: hit, moon } = pickLead(sky.transits);
  const card = hit ? buildTransitCard(cardInput(hit), { type: null, authority: null }) : null;
  const lamp = stoplightLamp(hit ? { nature: hit.nature, peak: hit.peak } : null, card ? card.title : null);
  const note = moonNote(moon);
  return { choice: CHOICE[lamp.state], reason: note ? `${lamp.reason} ${note}` : lamp.reason };
}
