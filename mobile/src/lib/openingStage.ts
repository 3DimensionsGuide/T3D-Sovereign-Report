import type { LampState } from '@/lib/triadTypes';

/**
 * What the opening needs to know about the screen waiting under it. The app opens on Today or on the welcome screen while
 * the logo is still lighting up, and each tells the opening where its light should land. Kept apart from both, so neither
 * screen depends on the opening.
 */
export interface DialPlace { centerY: number; size: number }

let lamp: LampState | null = null;
let dial: DialPlace | null = null;
let done = false;
const listeners = new Set<() => void>();
const say = () => listeners.forEach((l) => l());

/** Today knows its signal. */
export function tellLamp(state: LampState): void {
  if (done || lamp === state) return;
  lamp = state;
  say();
}
/** The welcome screen knows where its dial stands. */
export function tellDial(place: DialPlace): void {
  if (done || (dial?.centerY === place.centerY && dial.size === place.size)) return;
  dial = place;
  say();
}
export const openingLamp = (): LampState | null => lamp;
export const openingDial = (): DialPlace | null => dial;

/** True once the opening has gone, and for the rest of the time the app is running. */
export const openingDone = (): boolean => done;
export function finishOpening(): void {
  if (done) return;
  done = true;
  say();
}
export function onOpening(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
