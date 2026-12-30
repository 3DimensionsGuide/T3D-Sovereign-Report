/**
 * How to drive the Earthly and Cosmic Vehicles together, in plain words.
 *
 * From the T3D teaching: the Earthly Strategy for practical matters, the Cosmic Strategy for spiritual and creative
 * callings, both Authorities when a choice touches both, and balance rather than a leader.
 */

import { pickAuthorityKey } from '@/lib/app/practice';

export interface DualVehicleGuide {
  /** What to do, in order. */
  steps: string[];
  balance: string;
  about: string;
}

interface Side { type: string; authority: string }

const STEER: Record<string, string> = {
  Generator: 'respond to what shows up',
  'Manifesting Generator': 'respond to what shows up, then initiate',
  Projector: 'wait for the invitation',
  Manifestor: 'inform the people it affects, then initiate',
  Reflector: 'give big choices a full lunar cycle',
};

const YES: Record<string, string> = {
  Sacral: 'a yes from your gut',
  Emotional: 'a feeling that stays steady over time',
  Splenic: 'a quiet yes in the first moment',
  Ego: 'something you truly want and have the will for',
  'Self-Projected': 'a yes you can hear when you say it aloud',
  Mental: 'clarity after talking it through',
  Lunar: 'an answer that holds across a lunar cycle',
  None: 'clarity after talking it through',
};

const steer = (type: string): string => STEER[type] ?? 'follow its Strategy';
const yes = (authority: string): string => YES[pickAuthorityKey(authority) ?? ''] ?? 'a clear yes';

/** `place` is where the reader is: the last line says the rest of it uses the Earthly Vehicle. */
export function dualVehicleGuide(earthly: Side, cosmic: Side, place: 'app' | 'report' = 'app'): DualVehicleGuide {
  const steps = earthly.type === cosmic.type
    ? [`Both of your vehicles are ${earthly.type}s, so one Strategy works in both parts of your life: ${steer(earthly.type)}.`]
    : [
        `For work, money and practical life, steer by your Earthly Vehicle: ${steer(earthly.type)}.`,
        `For creative and spiritual callings, steer by your Cosmic Vehicle: ${steer(cosmic.type)}.`,
      ];
  steps.push(
    pickAuthorityKey(earthly.authority) === pickAuthorityKey(cosmic.authority)
      ? `When a choice touches both, one signal answers for both, because they share an Authority: ${yes(earthly.authority)}.`
      : `When a choice touches both, wait for both: ${yes(earthly.authority)} (Earthly) and ${yes(cosmic.authority)} (Cosmic).`,
  );
  return {
    steps,
    balance: 'Neither one leads. Drive only the Cosmic and you lose touch with the ground. Drive only the Earthly and you stay caught in conditioning.',
    about: `Standard Human Design has one chart, your Earthly one. T3D adds the Cosmic: the same birth, measured against the stars instead of the seasons. The rest of the ${place} uses your Earthly Vehicle.`,
  };
}
