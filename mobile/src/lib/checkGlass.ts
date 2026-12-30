import { CHECK_ORDER, lampForChoice, type CheckKey } from './practiceLamps';
import type { LampState } from './triadTypes';

/**
 * The glass at the top of Practice: a gem for the Authority, a pyramid for the Road and a sphere for the Stoplight.
 * The shape says which check it is and the color says how it was answered. The numbers match the pictures in
 * assets/images/checks; change both together or neither. Plain, with no React, so it can be tested without a phone.
 */
export const CHECKS: readonly CheckKey[] = CHECK_ORDER;
export const CHECK_LABEL: Record<CheckKey, string> = { vehicle: 'Authority', road: 'Road', stoplight: 'Stoplight' };

/** The picture, in points, on a phone 390 points wide. It scales with the width. */
export const GLASS_WIDTH = 390;
export const GLASS_HEIGHT = 360;
/**
 * The pictures were made with the gem on the left. A decision ends with the Authority, so `CheckGlass` shows them
 * mirrored: the sphere on the left, the gem on the right, and the lamps light from left to right.
 */
/** The part of the picture, before mirroring, that each lamp's light reaches. */
export const LAMP_BOX: Record<CheckKey, { x: number; y: number; w: number; h: number }> = {
  vehicle: { x: 0, y: 40, w: 180, h: 320 },
  road: { x: 90, y: 40, w: 210, h: 320 },
  stoplight: { x: 208, y: 40, w: 182, h: 320 },
};
/** The middle of each lamp as it is seen, after mirroring, where its label is centered. */
export const LAMP_CENTER: Record<CheckKey, number> = { stoplight: 76, road: 194, vehicle: 315 };
/** Where the labels start and where the picture ends for the page below it. */
export const LABEL_TOP = 256;
export const LABEL_HEIGHT = 44;

/** After the page has come back to the top, so the light is seen coming on. */
export const LIGHT_DELAY_MS = 320;

export type Lamps = Record<CheckKey, LampState | null>;
export const DARK: Lamps = { vehicle: null, road: null, stoplight: null };

/**
 * Which lamps are lit. A lamp lights when its check is finished, not while it is being answered, so `current` is the
 * check being asked: -1 before the first, 3 at the result.
 */
export function lampsFor(answers: Partial<Record<string, string>>, current: number): Lamps {
  const out = { ...DARK };
  CHECKS.forEach((k, i) => { if (i < current) out[k] = lampForChoice(k, answers[k]); });
  return out;
}

/** The lamps of a decision already saved. */
export function lampsOf(d: { vehicle: string; road: string; light: string } | undefined): Lamps {
  return d ? lampsFor({ vehicle: d.vehicle, road: d.road, stoplight: d.light }, CHECKS.length) : DARK;
}
