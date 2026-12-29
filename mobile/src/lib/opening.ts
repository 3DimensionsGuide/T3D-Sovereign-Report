/**
 * The first two seconds after the app opens, once each time it starts. The gold logo catches the light, its three lights
 * come on, and then one of them becomes the screen: today's light grows into the lamp on Today, or, for someone new, the
 * logo settles into the empty dial. Functions marked 'worklet' also run on the animation thread.
 */
import { between, BEAD_PICTURE } from './introTriad';
import { LOGO_LIGHTS } from './logoLights';

/** The logo's picture is this wide in points, the same as the still picture the phone shows while the app loads. */
export const LOGO_WIDTH = 280;
/** The picture has room round the letters for their glow. Its size in the logo's own pixels, and the middle of it. */
export const LOGO_PICTURE = { width: 3.5 * (694 / 3), height: 2.7 * (694 / 3), cx: 347, cy: 253 } as const;
export const LOGO_RATIO = LOGO_PICTURE.width / LOGO_PICTURE.height;

/** Where a light sits from the middle of the picture, its radius, and the size of its own picture, for a logo this wide. */
export function lightSpot(index: number, width: number): { x: number; y: number; radius: number; picture: number } {
  const k = width / LOGO_PICTURE.width;
  const l = LOGO_LIGHTS[index]!;
  return { x: (l.cx - LOGO_PICTURE.cx) * k, y: (l.cy - LOGO_PICTURE.cy) * k, radius: l.r * k, picture: l.r * k * BEAD_PICTURE };
}

/** How wide the logo's picture is inside a dial of this size, so its letters fill half of it. */
export function dialLogo(size: number): number {
  return Math.round(size * 0.5 * (3.5 / 3));
}

/** The lights are on and the next screen is chosen, in milliseconds. */
export const LIGHTS_MS = 980;
/** How much longer the lights wait for today's signal before the screen simply opens. */
export const WAIT_MS = 1000;
export const LAMP_MS = 1000;
export const DIAL_MS = 760;
export const LEAVE_MS = 320;

export const SWEEP = { frames: 8, columns: 4, rows: 2 } as const;

/** One light coming on: how lit it is, and the short bloom as it catches. */
export function catching(index: number, t: number): { on: number; bloom: number } {
  'worklet';
  const at = 0.22 + index * 0.2;
  return { on: between(at, at + 0.13, t), bloom: between(at, at + 0.1, t) * (1 - between(at + 0.12, at + 0.5, t)) };
}

/** The light that crosses the gold: which picture, how much of the next, and how strong. */
export function sweep(t: number): { index: number; blend: number; light: number } {
  'worklet';
  const s = ((t - 0.08) / 0.92) * (SWEEP.frames + 1) - 1;
  const at = Math.max(0, Math.min(SWEEP.frames - 1, s));
  const index = Math.min(SWEEP.frames - 2, Math.floor(at));
  return { index, blend: at - index, light: Math.max(0, Math.min(1, s + 1, SWEEP.frames - s)) };
}

/** Today's light coming nearer until it is the lamp. `go` runs from 0 to 1. */
export function nearing(go: number): { near: number; others: number; logo: number; lamp: number; own: number; room: number } {
  'worklet';
  return {
    near: between(0.02, 0.87, go),
    others: 1 - between(0, 0.14, go),
    logo: 1 - between(0.22, 0.52, go),
    lamp: between(0.26, 0.54, go),
    own: 1 - between(0.52, 0.62, go),
    room: between(0.74, 1, go),
  };
}
