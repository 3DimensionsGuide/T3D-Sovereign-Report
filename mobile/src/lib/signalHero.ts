import { summaryLine } from './copyText';
import type { DailySignal, Lamp, LampState } from './triadTypes';

/** The lamp picture was drawn on a page 390 points wide; everything over it scales with the phone's width. */
const DESIGN_WIDTH = 390;
const ART_HEIGHT = 430;
/** Where the big word starts, measured from the top of the picture: just under the lit lens. */
const WORD_TOP = 398;

export interface HeroSize { artHeight: number; wordTop: number }

export function heroSize(width: number): HeroSize {
  const scale = (Number.isFinite(width) && width > 0 ? width : DESIGN_WIDTH) / DESIGN_WIDTH;
  return { artHeight: Math.round(ART_HEIGHT * scale), wordTop: Math.round(WORD_TOP * scale) };
}

const CAUTION: Record<LampState, number> = { go: 0, slow: 1, pause: 2 };

/**
 * The lens to quote under the big word: the most careful one, because that is what the person needs to know
 * first. When several are equal, the Stoplight speaks before the Road, and the Road before the Vehicle.
 */
export function leadLamp(signal: DailySignal): Lamp {
  const inOrder = [signal.stoplight, signal.road, signal.vehicle].filter((l): l is Lamp => !!l);
  return inOrder.reduce((best, l) => (CAUTION[l.state] > CAUTION[best.state] ? l : best));
}

/** Its reason, as whole sentences short enough for two lines. */
export function leadReason(signal: DailySignal): string {
  return summaryLine(leadLamp(signal).reason, 90);
}
