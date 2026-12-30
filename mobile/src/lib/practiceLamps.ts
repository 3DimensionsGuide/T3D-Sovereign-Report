import type { VerdictKey, WaitReason } from './practiceTypes';
import type { LampState } from './triadTypes';

/**
 * Practice speaks in the same words as the rest of the app: Go, Slow, Pause.
 * Each of the three checks answers with one lamp, and the result is one lamp too.
 * The mapping is fixed and visible, never a hidden score.
 */

export type CheckKey = 'vehicle' | 'road' | 'stoplight';

/**
 * The order of a decision: notice the Stoplight, place it on the Road, then the Vehicle decides (Tyler, December 30,
 * 2026). Everywhere T3D itself is explained the order stays Vehicle, Road, Stoplight.
 */
export const CHECK_ORDER: readonly CheckKey[] = ['stoplight', 'road', 'vehicle'];

const CHOICE_LAMP: Record<CheckKey, Record<string, LampState>> = {
  vehicle: { yes: 'go', unclear: 'slow', no: 'pause' },
  road: { toward: 'go', unsure: 'slow', away: 'pause' },
  stoplight: { green: 'go', yellow: 'slow', red: 'pause' },
};

/** The lamp a chosen answer lights, or null when nothing is chosen yet. */
export function lampForChoice(check: CheckKey, choiceId: string | undefined): LampState | null {
  if (!choiceId) return null;
  return CHOICE_LAMP[check][choiceId] ?? null;
}

/**
 * Proceed lights Go. "Look again" lights Slow. Both a held decision and a clear no light Pause, and the
 * sentence under the lamp says which of the two it is.
 */
export const VERDICT_LAMP: Record<VerdictKey, LampState> = {
  proceed: 'go',
  careful: 'slow',
  reconsider: 'slow',
  wait: 'pause',
  decline: 'pause',
};

export const LAMP_WORD: Record<LampState, string> = { go: 'Go', slow: 'Slow', pause: 'Pause' };

export const CHECK_NAME: Record<CheckKey, string> = {
  vehicle: 'Your Authority',
  road: 'Your Road',
  stoplight: 'The Stoplight',
};

/** One plain line for a screen reader: each check and the lamp that is lit. */
export function spokenLamps(lamps: Record<CheckKey, LampState | null>): string {
  return CHECK_ORDER
    .map((k) => `${CHECK_NAME[k]}: ${lamps[k] ? LAMP_WORD[lamps[k]] : 'not answered'}.`)
    .join(' ');
}

/**
 * Simple, visible rule: the Authority decides; the Stoplight and the Road before it are context. A clear yes with a
 * Slow from either of the others is still a yes, but it reads "Go carefully", not "Your checks line up".
 */
export function verdictFor(vehicle: string, road: string, light: string): VerdictKey {
  if (vehicle === 'no') return 'decline';
  if (vehicle === 'unclear') return 'wait';
  if (light === 'red') return 'wait';
  if (road === 'away') return 'reconsider';
  if (road === 'unsure' || light === 'yellow') return 'careful';
  return 'proceed';
}

/** Which check put a decision on hold, for an answer set whose verdict is `wait`. */
export function waitReason(vehicle: string, light: string): WaitReason {
  if (vehicle === 'yes') return 'timing';
  return light === 'red' ? 'both' : 'authority';
}
