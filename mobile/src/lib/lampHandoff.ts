import type { LampState } from '@/lib/triadTypes';

/**
 * A lamp that is already lit when Today opens. The animations that end in Today's lamp leave its state here, and the lamp
 * on Today starts from it, so it never goes dark and lights a second time.
 */
let carried: LampState | null = null;
let left = 0;
/** After this long the person has moved on, and the lamp lights in its usual way. */
const KEEPS_MS = 6000;

export function carryLamp(state: LampState): void { carried = state; left = Date.now(); }
/** What was left, without taking it. */
export function carriedLamp(): LampState | null { return Date.now() - left < KEEPS_MS ? carried : null; }
/** Takes it: the next time the lamp lights in its usual way. */
export function takeLamp(): LampState | null {
  const state = carriedLamp();
  carried = null;
  return state;
}
