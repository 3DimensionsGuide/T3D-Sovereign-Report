/**
 * Today's Stoplight for the Decide flow, worked out exactly as the Today tab works it out: the tightest
 * sky contact to the person's chart, read through the same lamp rule. Practice shows it and pre-selects it,
 * so the person reads the real signal instead of guessing it. They can still change it.
 */

import { stoplightLamp } from '@/lib/app/signal';
import { buildTransitCard } from '@/lib/app/transitCard';
import type { DailySkyResult } from '@/server/engines/dailySky';

export type LightChoice = 'green' | 'yellow' | 'red';

export interface TodayLight {
  choice: LightChoice;
  /** The same one-line reason the Today tab shows under its Stoplight lamp. */
  reason: string;
}

const CHOICE = { go: 'green', slow: 'yellow', pause: 'red' } as const;

export function todayLight(sky: Pick<DailySkyResult, 'transits'>): TodayLight {
  const hit = sky.transits[0] ?? null;
  const card = hit
    ? buildTransitCard(
        {
          transiting: hit.transiting, natal: hit.natal, aspect: hit.aspect, nature: hit.nature,
          orb: hit.orb, peak: hit.peak, applying: hit.applying,
        },
        { type: null, authority: null },
      )
    : null;
  const lamp = stoplightLamp(hit ? { nature: hit.nature, peak: hit.peak } : null, card ? card.title : null);
  return { choice: CHOICE[lamp.state], reason: lamp.reason };
}
