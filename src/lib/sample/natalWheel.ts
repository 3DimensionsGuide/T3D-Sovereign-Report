/**
 * Geometry and data for the birth-chart wheel in the free sample pages.
 *
 * Pure functions, no drawing, so the layout rules can be tested without rendering a PDF.
 *
 * Conventions (the usual ones for a printed natal wheel):
 *   - Tropical zodiac, Whole Sign houses.
 *   - Longitude increases counter-clockwise. With an exact birth time the sign of the Ascendant
 *     begins at the left edge, so the Ascendant sits at the left. With no exact time there is no
 *     Ascendant and no houses, and 0 degrees Aries sits at the left instead.
 */

export const SIGNS = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
] as const;

export const SIGN_ABBR = [
  'Ari', 'Tau', 'Gem', 'Can', 'Leo', 'Vir', 'Lib', 'Sco', 'Sag', 'Cap', 'Aqu', 'Pis',
] as const;

/** The bodies shown on the wheel, in the order they appear in the table. */
export const WHEEL_BODIES: { key: string; name: string; abbr: string }[] = [
  { key: 'sun',       name: 'Sun',        abbr: 'Su' },
  { key: 'moon',      name: 'Moon',       abbr: 'Mo' },
  { key: 'mercury',   name: 'Mercury',    abbr: 'Me' },
  { key: 'venus',     name: 'Venus',      abbr: 'Ve' },
  { key: 'mars',      name: 'Mars',       abbr: 'Ma' },
  { key: 'jupiter',   name: 'Jupiter',    abbr: 'Ju' },
  { key: 'saturn',    name: 'Saturn',     abbr: 'Sa' },
  { key: 'uranus',    name: 'Uranus',     abbr: 'Ur' },
  { key: 'neptune',   name: 'Neptune',    abbr: 'Ne' },
  { key: 'pluto',     name: 'Pluto',      abbr: 'Pl' },
  { key: 'northNode', name: 'North Node', abbr: 'NN' },
];

export const norm360 = (d: number): number => ((d % 360) + 360) % 360;

export const signIndex = (lon: number): number => Math.floor(norm360(lon) / 30) % 12;

/** Whole Sign house (1 to 12) of a longitude, given the Ascendant's longitude. */
export function wholeSignHouse(lon: number, ascLon: number): number {
  return ((signIndex(lon) - signIndex(ascLon) + 12) % 12) + 1;
}

/** The longitude that sits at the left edge of the wheel. */
export function leftEdgeLongitude(ascLon: number | null): number {
  return ascLon === null ? 0 : signIndex(ascLon) * 30;
}

/** Screen angle in radians (0 = right, counter-clockwise positive) of a longitude. */
export function screenAngle(lon: number, leftEdge: number): number {
  return Math.PI + ((norm360(lon - leftEdge)) * Math.PI) / 180;
}

/** Point on a circle for a longitude, in screen coordinates where y grows downward. */
export function pointAt(cx: number, cy: number, r: number, lon: number, leftEdge: number): { x: number; y: number } {
  const t = screenAngle(lon, leftEdge);
  return { x: cx + r * Math.cos(t), y: cy - r * Math.sin(t) };
}

/**
 * Moves labels apart so no two are closer than `minGap` degrees around the circle, keeping their
 * order. Returns the display longitude for each input, in the input's order. Needs
 * count * minGap < 360, otherwise it returns the inputs unchanged.
 */
export function spreadLongitudes(lons: number[], minGap: number): number[] {
  const n = lons.length;
  if (n < 2 || n * minGap >= 360) return lons.map(norm360);

  const order = lons.map((l, i) => ({ l: norm360(l), i })).sort((a, b) => a.l - b.l);
  const p = order.map(o => o.l);

  for (let pass = 0; pass < 500; pass++) {
    let moved = false;
    for (let k = 0; k < n; k++) {
      const next = k === n - 1 ? p[0]! + 360 : p[k + 1]!;
      const gap = next - p[k]!;
      if (gap < minGap - 1e-9) {
        const push = (minGap - gap) / 2;
        p[k] = p[k]! - push;
        if (k === n - 1) p[0] = p[0]! + push; else p[k + 1] = p[k + 1]! + push;
        moved = true;
      }
    }
    if (!moved) break;
  }

  const out = new Array<number>(n);
  order.forEach((o, k) => { out[o.i] = norm360(p[k]!); });
  return out;
}

export interface WheelBody {
  key: string;
  name: string;
  abbr: string;
  longitude: number;
  retrograde: boolean;
  sign: string;
  degree: number;
  minute: number;
  /** Whole Sign house, or null when the birth time is not exact. */
  house: number | null;
}

export interface WheelModel {
  bodies: WheelBody[];
  /** Ascendant longitude, or null when the birth time is not exact. */
  ascLongitude: number | null;
  leftEdge: number;
}

function num(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

/**
 * Reads the stored tropical chart (results.astrology.tropical) into what the wheel needs.
 * Returns null when no planet has a usable longitude, so the caller can leave the page out
 * rather than draw an empty wheel.
 */
export function buildWheelModel(tropical: unknown, ascLongitude: number | null): WheelModel | null {
  const chart = tropical && typeof tropical === 'object' ? (tropical as Record<string, unknown>) : {};
  const asc = ascLongitude === null ? null : norm360(ascLongitude);
  const bodies: WheelBody[] = [];

  for (const b of WHEEL_BODIES) {
    const raw = chart[b.key];
    const rec = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : null;
    const lon = rec ? num(rec['longitude']) : null;
    if (lon === null) continue;
    const l = norm360(lon);
    const within = l - signIndex(l) * 30;
    bodies.push({
      ...b,
      longitude: l,
      retrograde: rec?.['retrograde'] === true && b.key !== 'northNode',
      sign: SIGNS[signIndex(l)]!,
      degree: Math.floor(within),
      minute: Math.floor((within - Math.floor(within)) * 60),
      house: asc === null ? null : wholeSignHouse(l, asc),
    });
  }

  if (bodies.length === 0) return null;
  return { bodies, ascLongitude: asc, leftEdge: leftEdgeLongitude(asc) };
}

/** Sign, degree and minute of a longitude. */
export function describeLongitude(lon: number): Pick<WheelBody, 'degree' | 'minute' | 'sign'> {
  const l = norm360(lon);
  const within = l - signIndex(l) * 30;
  return { sign: SIGNS[signIndex(l)]!, degree: Math.floor(within), minute: Math.floor((within - Math.floor(within)) * 60) };
}

/** "15° 07' Libra" (a plain apostrophe: the report fonts have no prime sign) */
export function formatPlacement(b: Pick<WheelBody, 'degree' | 'minute' | 'sign'>): string {
  return `${b.degree}\u00B0 ${String(b.minute).padStart(2, '0')}' ${b.sign}`;
}

/**
 * The Ascendant's longitude from a stored tropical chart, or null when there is none. Reads the same
 * stored shapes the report builder does (houses.ascendant, houses.asc, then the first cusp), but
 * returns null instead of 0 when the value is missing, because a wrong Ascendant at 0 degrees Aries
 * would put every house in the wrong place without anyone noticing.
 */
export function ascendantFromChart(tropical: unknown): number | null {
  const chart = tropical && typeof tropical === 'object' ? (tropical as Record<string, unknown>) : null;
  const houses = chart?.['houses'];
  if (!houses || typeof houses !== 'object') return null;
  const h = houses as Record<string, unknown>;
  const pick = (v: unknown): number | null => {
    if (num(v) !== null) return num(v);
    if (v && typeof v === 'object') return num((v as Record<string, unknown>)['longitude']);
    return null;
  };
  const cusps = Array.isArray(h['cusps']) ? h['cusps'] : [];
  const found = pick(h['ascendant']) ?? pick(h['asc']) ?? pick(cusps[0]);
  return found === null ? null : norm360(found);
}

/** Glyphs for the astrology symbols font (public/fonts/T3DAstroSymbols.ttf). */
export const SIGN_GLYPHS = ['\u2648', '\u2649', '\u264A', '\u264B', '\u264C', '\u264D', '\u264E', '\u264F', '\u2650', '\u2651', '\u2652', '\u2653'] as const;

export const BODY_GLYPHS: Record<string, string> = {
  sun: '\u2609', moon: '\u263D', mercury: '\u263F', venus: '\u2640', mars: '\u2642',
  jupiter: '\u2643', saturn: '\u2644', uranus: '\u2645', neptune: '\u2646', pluto: '\u2647',
  northNode: '\u260A',
};

/** Fire, Earth, Air, Water for a sign index 0 to 11. */
export const ELEMENTS = ['Fire', 'Earth', 'Air', 'Water'] as const;
export const elementOf = (signIdx: number): number => ((signIdx % 4) + 4) % 4;

export type AspectKind = 'opposition' | 'trine' | 'square' | 'sextile';
export interface Aspect { a: string; b: string; kind: AspectKind; hard: boolean }

const ASPECTS: { kind: AspectKind; angle: number; orb: number; hard: boolean }[] = [
  { kind: 'opposition', angle: 180, orb: 7, hard: true },
  { kind: 'trine',      angle: 120, orb: 7, hard: false },
  { kind: 'square',     angle: 90,  orb: 6, hard: true },
  { kind: 'sextile',    angle: 60,  orb: 4, hard: false },
];

/**
 * The major aspects between the planets (Sun to Pluto; the Node is left out). Conjunctions are not
 * drawn, because planets that close already sit together on the wheel.
 */
export function findAspects(bodies: Pick<WheelBody, 'key' | 'longitude'>[]): Aspect[] {
  const list = bodies.filter(b => b.key !== 'northNode');
  const out: Aspect[] = [];
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const raw = Math.abs(list[i]!.longitude - list[j]!.longitude) % 360;
      const sep = raw > 180 ? 360 - raw : raw;
      const hit = ASPECTS.find(x => Math.abs(sep - x.angle) <= x.orb);
      if (hit) out.push({ a: list[i]!.key, b: list[j]!.key, kind: hit.kind, hard: hit.hard });
    }
  }
  return out;
}
