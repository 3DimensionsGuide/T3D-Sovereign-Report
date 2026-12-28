/**
 * The way from one tab to the next: the new page is already in place, and the dark over it opens outward from the
 * middle of its picture. Plain numbers with no React, so they can be tested without a phone.
 */
export const OPENING = {
  /** Long enough to see where you have arrived, short enough for something done many times a day. */
  ms: 380,
  /** The dark is taken off the screen after this long whatever happens, so no page can ever stay covered. */
  removeAfterMs: 650,
} as const;

/** Pages not opened yet are built while the phone is idle, so the first visit to a tab does not wait. */
export const PREPARE = {
  /** Lets Today arrive and light its lamp first. */
  firstMs: 1600,
  /** Between pages, and after any change of tab, so building never happens while something is moving. */
  nextMs: 700,
} as const;

/** The dark is drawn once at this size and only stretched after that. Its edge is soft, so stretching never shows. */
export const DARK_SIZE = 320;
/** The clear middle and where the dark is full, as shares of the drawing's half width. */
export const CLEAR = 0.2;
export const DARK = 0.6;

/** The middle of each page's picture. x and y are shares of the phone's width, and the pictures scale with it. */
const PICTURE: Record<string, { x: number; y: number; belowClock?: boolean }> = {
  today: { x: 0.5, y: 0.6 },
  // The dial sits under the clock instead of behind it.
  chart: { x: 0.5, y: 0.52, belowClock: true },
  readings: { x: 0.5, y: 0.65 },
  // The light on the horizon, where the road begins.
  timeline: { x: 0.6, y: 0.5 },
  // The three glass lamps, which sit under the clock and the title.
  practice: { x: 0.5, y: 0.4, belowClock: true },
};

/** Where the opening is centered on a tab. */
export function openingCenter(tab: string, width: number, insetTop: number): { x: number; y: number } {
  const p = PICTURE[tab] ?? { x: 0.5, y: 0.5 };
  return { x: p.x * width, y: p.y * width + (p.belowClock ? insetTop : 0) };
}

/**
 * How far the drawing is stretched at the start and the end. It is the same for every tab, so the layer can wait,
 * already stretched, for whichever tab comes next.
 */
export function openingScale(width: number, height: number, insetTop: number): { from: number; to: number } {
  /** The longest way from any picture's middle to a corner. */
  const reach = Math.max(...Object.keys(PICTURE).map((tab) => {
    const { x, y } = openingCenter(tab, width, insetTop);
    return Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
  }));
  const half = DARK_SIZE / 2;
  // At the start the square covers the whole phone; at the end its clear middle does.
  return { from: (reach / half) * 1.02, to: (reach / (half * CLEAR)) * 1.02 };
}
