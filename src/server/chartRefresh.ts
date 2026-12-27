/**
 * Recalculating a saved chart with the engines running now, and saying what changed.
 *
 * A chart is calculated once and kept, so a corrected formula never reaches the charts saved before it. This is the
 * one place that knows how to redo one, used by the admin route. Nothing here touches the database.
 */

import { calculateAstrology } from '@/server/engines/astrology';
import { calculateHumanDesign } from '@/server/engines/human_design';
import { calculateNumerology } from '@/server/engines/numerology';
import type { GateActivation } from '@/server/engines/types';
import { calculateVariables } from '@/lib/report/tokens';

type Fields = Record<string, unknown>;

export interface SavedChart {
  firstName: string;
  middleName: string | null;
  lastName: string;
  birthData: unknown;
  results: unknown;
}

export interface ChartResults {
  [key: string]: Fields;
  astrology: Fields;
  numerology: Fields;
  humanDesign: Fields;
}

interface BirthData {
  date: string;
  time: string;
  place: { latitude: number; longitude: number; timezone: string };
}

function readBirthData(value: unknown): BirthData | null {
  const b = value as Partial<BirthData> | null;
  const p = b?.place;
  if (!b?.date || !b.time || !p?.timezone) return null;
  if (typeof p.latitude !== 'number' || typeof p.longitude !== 'number') return null;
  return { date: b.date, time: b.time, place: p };
}

/** The whole chart again from the saved birth details, or null when those details are incomplete. */
export function recalculate(chart: SavedChart): ChartResults | null {
  const birth = readBirthData(chart.birthData);
  if (!birth) return null;
  const moment = {
    birthDate: birth.date, birthTime: birth.time,
    latitude: birth.place.latitude, longitude: birth.place.longitude, timezone: birth.place.timezone,
  };
  return {
    astrology: calculateAstrology(moment) as unknown as Fields,
    numerology: calculateNumerology({
      firstName: chart.firstName, middleName: chart.middleName ?? undefined, lastName: chart.lastName, birthDate: birth.date,
    }) as unknown as Fields,
    humanDesign: calculateHumanDesign(moment) as unknown as Fields,
  };
}

/** JSON with sorted keys, so two equal objects built in a different order compare as equal. */
export function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  if (value && typeof value === 'object') {
    const obj = value as Fields;
    return `{${Object.keys(obj).sort().map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`).join(',')}}`;
  }
  return JSON.stringify(value) ?? 'null';
}

const HUMAN_DESIGN_FIELDS = [
  'type', 'authority', 'profile', 'strategy', 'notSelf', 'incarnationCross', 'definedCenters', 'undefinedCenters', 'activeChannels',
] as const;
const NUMEROLOGY_FIELDS = [
  'lifePath', 'destiny', 'soulUrge', 'personality', 'hiddenPassion', 'karmicLessons', 'pinnacles', 'challenges',
] as const;

const gatesOf = (hd: Fields): GateActivation[] => (Array.isArray(hd.activeGates) ? (hd.activeGates as GateActivation[]) : []);
const gateLines = (hd: Fields): string[] => gatesOf(hd).map((g) => `${g.epoch} ${g.planet} ${g.gate}.${g.line}`).sort();
const arrows = (hd: Fields): (string | undefined)[] => {
  const v = calculateVariables(gatesOf(hd));
  return [v.digestion?.arrow, v.environment?.arrow, v.perspective?.arrow, v.motivation?.arrow];
};
const signs = (astrology: Fields): Record<string, unknown> => {
  const out: Record<string, unknown> = {};
  for (const zodiac of ['tropical', 'sidereal']) {
    const chart = (astrology[zodiac] ?? {}) as Record<string, { sign?: string; ascendant?: number } | undefined>;
    for (const [body, position] of Object.entries(chart)) if (position?.sign) out[`${zodiac}.${body}`] = position.sign;
    const rising = chart.houses?.ascendant;
    if (typeof rising === 'number') out[`${zodiac}.rising`] = Math.floor((((rising % 360) + 360) % 360) / 30);
  }
  return out;
};

/**
 * What a reader would see change. Positions that moved by an arc-second without crossing into another sign, gate,
 * line or arrow are left out on purpose: they are more exact, but they read the same.
 */
export function visibleChanges(stored: unknown, fresh: ChartResults): string[] {
  const old = (stored ?? {}) as Partial<ChartResults>;
  const oldHd = old.humanDesign ?? {};
  const oldNum = old.numerology ?? {};
  const differs = (a: unknown, b: unknown): boolean => stableStringify(a) !== stableStringify(b);
  const changed: string[] = [];
  for (const k of HUMAN_DESIGN_FIELDS) if (differs(oldHd[k], fresh.humanDesign[k])) changed.push(k);
  if (differs(gateLines(oldHd), gateLines(fresh.humanDesign))) changed.push('gates');
  if (differs(arrows(oldHd), arrows(fresh.humanDesign))) changed.push('variables');
  for (const k of NUMEROLOGY_FIELDS) if (differs(oldNum[k], fresh.numerology[k])) changed.push(k);
  if (differs(signs(old.astrology ?? {}), signs(fresh.astrology))) changed.push('signs');
  return changed;
}
