/**
 * The Merkabah as a glass star that turns under a finger.
 *
 * Forty pictures, three degrees apart, cover a third of a turn. After that the star looks the same again. Every sixth of
 * a turn the other vehicle faces the reader: Earthly at 30 degrees, Cosmic at 90. The pictures are one sheet,
 * `assets/images/star/star.webp`. Change the sheet and these numbers together or neither.
 */
export const STAR = { width: 236, height: 264, columns: 8, rows: 5, frames: 40, step: 3, first: 30 } as const;

export type Facing = 'earthly' | 'cosmic';

/** Where the star rests with the Earthly Vehicle in front, and where it starts its one turn on arrival. */
export const EARTHLY_ANGLE = 30;
export const COSMIC_ANGLE = 90;
/** From one vehicle to the other. */
export const SIXTH = 60;

/** Degrees turned for every point the finger moves, so a comfortable swipe goes from one vehicle to the other. */
export const DEGREES_PER_POINT = 0.6;
/** A sideways move this long, and more sideways than up or down, turns the star. Anything else scrolls the page. */
const SIDEWAYS = 6;

export function isTurning(dx: number, dy: number): boolean {
  return Math.abs(dx) > SIDEWAYS && Math.abs(dx) > Math.abs(dy) * 1.2;
}

/** Which rest position is nearest, counted in sixths of a turn. Even numbers are Earthly, odd are Cosmic. */
export function faceIndex(angle: number): number {
  return Math.round((angle - EARTHLY_ANGLE) / SIXTH);
}

export function faceAngle(index: number): number {
  return EARTHLY_ANGLE + index * SIXTH;
}

export function facingOf(index: number): Facing {
  return index % 2 === 0 ? 'earthly' : 'cosmic';
}

/** Where the star comes to rest when a finger lets go at this speed, in degrees a second. */
export function restIndex(angle: number, speed: number): number {
  // A short glide: an easy swipe brings the next vehicle round, and only a quick flick goes one further.
  const s = Math.max(-420, Math.min(420, speed));
  return faceIndex(angle + s * 0.15);
}

/** Which picture shows, and how much of the next one lies over it. */
export function starFrame(angle: number): { index: number; next: number; blend: number } {
  'worklet';
  const f = ((((angle - 30) / 3) % 40) + 40) % 40;
  const index = Math.floor(f) % 40;
  return { index, next: (index + 1) % 40, blend: f - Math.floor(f) };
}

/** 1 when the Earthly Vehicle faces the reader, 0 when the Cosmic does. */
export function earthlyShare(angle: number): number {
  'worklet';
  return (1 + Math.cos(((angle - 30) * 3 * Math.PI) / 180)) / 2;
}
