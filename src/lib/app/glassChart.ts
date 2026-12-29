/**
 * Where things sit on the glass pictures in public/glass (390 by 560 points), the same pictures the app opens its
 * readings with. Layout only: which Centers and channels are lit comes from the engine. The numbers are the app's
 * (mobile/src/charts/bodygraphLayout.ts and mobile/src/lib/opener.ts); tests/app/siteResults.test.ts keeps them alike.
 */

type XY = readonly [number, number];

export const GLASS_W = 390;
export const GLASS_H = 560;

/** Where each lit Center's own picture sits: left, top, width, height. */
export const LIT_CENTER: Readonly<Record<string, readonly [number, number, number, number]>> = {
  head: [125, 20, 140, 124], ajna: [125, 86, 140, 116], throat: [118, 142, 154, 124], g_center: [125, 200, 140, 140], heart: [190, 221, 120, 123],
  sacral: [118, 280, 154, 133], spleen: [39, 273, 147, 161], solar_plexus: [204, 273, 147, 161], root: [118, 366, 154, 124],
};

/** The order the Centers light in, from the ground up. */
export const LIGHT_ORDER = ['root', 'sacral', 'spleen', 'solar_plexus', 'heart', 'g_center', 'throat', 'ajna', 'head'] as const;

/** Anchor point of every gate on the 400 by 600 bodygraph drawing. */
export const GATE_ANCHORS: Readonly<Record<number, XY>> = {
  64: [172, 85], 61: [200, 85], 63: [228, 85],
  47: [172, 125], 24: [200, 125], 4: [228, 125], 17: [176, 143], 43: [200, 168], 11: [224, 143],
  62: [172, 205], 23: [200, 205], 56: [228, 205], 35: [250, 216], 12: [250, 234], 45: [250, 252],
  16: [150, 216], 20: [150, 248], 31: [172, 262], 8: [200, 262], 33: [228, 262],
  1: [200, 290], 7: [181, 309], 13: [219, 309], 25: [240, 330], 15: [181, 351], 2: [200, 370], 46: [219, 351], 10: [160, 330],
  21: [280, 320], 51: [266, 350], 40: [293, 375], 26: [265, 375],
  5: [172, 405], 14: [200, 405], 29: [228, 405], 34: [150, 420], 27: [150, 455], 59: [250, 440], 42: [172, 475], 3: [200, 475], 9: [228, 475],
  48: [53, 406], 57: [75.5, 419.8], 44: [102.5, 436], 50: [111.5, 458], 32: [84.5, 474.5], 28: [62, 488.5], 18: [35, 490],
  36: [347, 406], 22: [324.5, 420], 37: [297.5, 436], 6: [288.5, 458], 49: [315.5, 474.5], 55: [338, 488.5], 30: [365, 490],
  53: [172, 530], 60: [200, 530], 52: [228, 530], 54: [150, 544], 38: [150, 558], 58: [150, 572], 19: [250, 544], 39: [250, 558], 41: [250, 572],
};

/** The one channel drawn as a curve. */
const CURVED: Readonly<Record<string, XY>> = { '20-34': [112, 334] };

const at = ([x, y]: XY) => [(x - 200) * 0.69 + 195, (y - 28) * 0.69 + 62].map((n) => n.toFixed(1)).join(' ');

/** The path of one defined channel over the glass picture, or '' for a pair that is not a channel's. */
export function channelPath(gateA: number, gateB: number): string {
  const [a, b] = gateA < gateB ? [gateA, gateB] : [gateB, gateA];
  const from = GATE_ANCHORS[a];
  const to = GATE_ANCHORS[b];
  if (!from || !to) return '';
  const curve = CURVED[`${a}-${b}`];
  return curve ? `M ${at(from)} Q ${at(curve)} ${at(to)}` : `M ${at(from)} L ${at(to)}`;
}
