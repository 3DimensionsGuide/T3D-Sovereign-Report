/**
 * The openers of the three readings: one cast-glass picture, one name and one line for each lens.
 * Pure wording and measurements, so they can be tested without a phone.
 *
 * The Life Path line is not here on purpose. It is the first sentence of the person's own reading, and reading
 * text is served by the site, never shipped inside the app.
 */

/** The size the glass pictures were drawn at, in points. */
export const OPENER_W = 390;
export const OPENER_H = 560;

export const TYPE_LINE: Readonly<Record<string, string>> = {
  Generator: 'Wait for life to offer something.',
  'Manifesting Generator': 'Respond first. Move once it\'s clear.',
  Projector: 'Invited, your clarity transforms things.',
  Manifestor: 'Get clear. Inform. Then move.',
  Reflector: 'Give it a full lunar cycle.',
};

export const SIGN_LINE: Readonly<Record<string, string>> = {
  Aries: 'Toward the courage to begin.',
  Taurus: 'Toward what endures.',
  Gemini: 'Toward connecting ideas and people.',
  Cancer: 'Toward belonging and protection.',
  Leo: 'Toward self-expression that warms others.',
  Virgo: 'Toward making things work better.',
  Libra: 'Toward balance, relationship and aesthetic intelligence.',
  Scorpio: 'Toward depth and truth.',
  Sagittarius: 'Toward meaning and the next horizon.',
  Capricorn: 'Toward mastery and the long game.',
  Aquarius: 'Toward collective intelligence and the future.',
  Pisces: 'Toward depth and imagination.',
};

export const LIFE_PATH_NAME: Readonly<Record<number, string>> = {
  1: 'The Pioneer', 2: 'The Diplomat', 3: 'The Communicator', 4: 'The Builder', 5: 'The Explorer', 6: 'The Nurturer',
  7: 'The Seeker', 8: 'The Authority', 9: 'The Sage', 11: 'The Illuminator', 22: 'The Master Builder', 33: 'The Master Teacher',
};

/** How wide each letter of the title font is, as a share of its size. */
const WIDTH: Readonly<Record<string, number>> = {
  A: 0.66, B: 0.66, C: 0.7, D: 0.76, E: 0.62, F: 0.58, G: 0.72, I: 0.36, L: 0.6, M: 0.91, N: 0.72, P: 0.62, R: 0.68, S: 0.57, T: 0.65, V: 0.66,
  a: 0.51, b: 0.58, c: 0.49, d: 0.59, e: 0.51, f: 0.34, g: 0.55, h: 0.6, i: 0.31, j: 0.29, k: 0.57, l: 0.3, m: 0.9, n: 0.61, o: 0.56, p: 0.59,
  q: 0.58, r: 0.46, s: 0.46, t: 0.35, u: 0.6, v: 0.5, w: 0.78, x: 0.53, y: 0.51, z: 0.47, ' ': 0.24,
};
const lineWidth = (text: string, size: number) => [...text].reduce((sum, ch) => sum + (WIDTH[ch] ?? 0.62), 0) * size * 0.985;

/** The title sizes, largest first. The last one may take two lines. */
export const TITLE_SIZES = [72, 60, 46] as const;
export type TitleSize = (typeof TITLE_SIZES)[number];

/** The largest size at which the whole name fits on one line; a longer name is set at 46 over two lines. */
export function titleSize(title: string, room: number, short = false): TitleSize {
  return short ? 46 : TITLE_SIZES.find((s) => lineWidth(title, s) <= room) ?? 46;
}

/**
 * "Life Path 34/7". The sum before the last step comes from the reading; it is left off if it does not end at
 * the number on the chart, so the words never disagree with the glass above them.
 */
export function lifePathLabel(lifePath: number, display: string | null | undefined): string {
  const fits = !!display && Number(display.split('/').pop()) === lifePath;
  return `Life Path ${fits ? display : lifePath}`;
}

export interface OpenerLayout {
  scale: number;
  /** How far the picture is lifted, so its top is cropped a little on a short phone. */
  lift: number;
  /** Where the words start, from the top of the phone. */
  textTop: number;
  /** The least room the words take, so the switch below stays in one place on all three lenses. */
  textRoom: number;
  /** A phone too short for the largest name and the switch together, such as an iPhone SE. */
  short: boolean;
}

export function openerLayout(width: number, height: number): OpenerLayout {
  const scale = width / OPENER_W;
  const short = height < 740;
  const lift = short ? 38 : 0;
  return { scale, lift, textTop: 466 * scale - lift, textRoom: short ? 118 : 206, short };
}

// ───────────── the glass bodygraph ─────────────

type XY = readonly [number, number];

/** From the bodygraph drawing (400 by 600) to the glass picture. */
const K = 0.69;
export const glassPoint = ([x, y]: XY): [number, number] => [(x - 200) * K + 195, (y - 28) * K + 62];

/** Where each lit center sits in the picture: left, top, width, height. The pictures carry their own glow. */
export const LIT_CENTER: Readonly<Record<string, readonly [number, number, number, number]>> = {
  head: [125, 20, 140, 124], ajna: [125, 86, 140, 116], throat: [118, 142, 154, 124], g_center: [125, 200, 140, 140], heart: [190, 221, 120, 123],
  sacral: [118, 280, 154, 133], spleen: [39, 273, 147, 161], solar_plexus: [204, 273, 147, 161], root: [118, 366, 154, 124],
};

/** The order the centers light in, from the ground up. */
export const LIGHT_ORDER = ['root', 'sacral', 'spleen', 'solar_plexus', 'heart', 'g_center', 'throat', 'ajna', 'head'] as const;

/** The path of one defined channel over the glass picture. */
export function channelPath(gates: readonly [number, number], anchors: Readonly<Record<number, XY>>, curves: Readonly<Record<string, XY>>): string {
  const [a, b] = gates[0] < gates[1] ? gates : [gates[1], gates[0]];
  const from = anchors[a];
  const to = anchors[b];
  if (!from || !to) return '';
  const at = (p: XY) => glassPoint(p).map((n) => n.toFixed(1)).join(' ');
  const curve = curves[`${a}-${b}`];
  return curve ? `M ${at(from)} Q ${at(curve)} ${at(to)}` : `M ${at(from)} L ${at(to)}`;
}
