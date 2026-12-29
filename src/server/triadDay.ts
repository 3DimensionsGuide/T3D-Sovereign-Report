/**
 * The three lenses for one person at one moment (server-side only). The Today screen and the Timeline's sixty days both
 * read a day here, so a day can never say Go on one screen and Slow on the other.
 */
import { DateTime } from 'luxon';
import type { DailySignal, VehicleGateData } from '@/lib/app/signal';
import { buildTriadToday, type TriadToday } from '@/lib/app/triadToday';
import { calculateDailySky, type DailySkyResult, type NatalSkyPoints } from '@/server/engines/dailySky';
import { calculateDayNumerology } from '@/server/engines/dayNumerology';
import { GATE_CENTER_MAP, UNIQUE_CHANNELS, longitudeToGate } from '@/server/engines/human_design';

/** The parts of a saved chart the Vehicle lamp needs. */
export interface VehicleChart {
  type?: string;
  authority?: string;
  activeGates?: Array<{ gate?: number }>;
  undefinedCenters?: string[];
}

export interface TriadPerson {
  natal: NatalSkyPoints;
  humanDesign: VehicleChart | undefined;
  birthDate: string;
}

const CHANNELS = UNIQUE_CHANNELS.map((c) => c.gates);

/** Without the person's gates there is no Vehicle lamp; the Road and Stoplight lamps still show. */
function gateData(hd: VehicleChart | undefined, sky: DailySkyResult): VehicleGateData | null {
  const natalGates = (hd?.activeGates ?? []).map((g) => g.gate).filter((g): g is number => typeof g === 'number');
  if (!natalGates.length || !Array.isArray(hd?.undefinedCenters)) return null;
  return {
    type: hd?.type ?? null,
    authority: hd?.authority ?? null,
    natalGates,
    undefinedCenters: hd?.undefinedCenters ?? [],
    transit: { sun: longitudeToGate(sky.skyLongitudes.sun).gate, moon: longitudeToGate(sky.skyLongitudes.moon).gate },
    channels: CHANNELS,
    gateCenter: GATE_CENTER_MAP,
  };
}

/** The whole reading for a calendar day (`localDate`), with the sky as it stands at `at`. */
export function triadAt(person: TriadPerson, localDate: string, at: Date, dayWord: 'today' | 'this day' = 'today'): TriadToday {
  const sky = calculateDailySky(person.natal, at);
  const hd = person.humanDesign;
  return buildTriadToday(
    { type: hd?.type ?? null, authority: hd?.authority ?? null },
    calculateDayNumerology(person.birthDate, localDate),
    sky,
    dayWord,
    gateData(hd, sky),
  );
}

export interface DaySignal { date: string; signal: DailySignal }

/**
 * Midday on a calendar day where the person is. Today reads every day but the live one at midday, so the Timeline does
 * too. The time zone's name knows when the clocks change; without one, the phone's offset today is used.
 */
export function middayOf(date: string, zone: string | null, tzOffsetMinutes: number): Date {
  const local = zone ? DateTime.fromISO(`${date}T12:00:00`, { zone }) : null;
  return local?.isValid ? local.toJSDate() : new Date(Date.parse(`${date}T12:00:00Z`) + tzOffsetMinutes * 60_000);
}

/** Go, Slow or Pause for each of these days, lens by lens. The first is the live day, read now. */
export function signalsFor(person: TriadPerson, dates: readonly string[], zone: string | null, tzOffsetMinutes: number, now: Date = new Date()): DaySignal[] {
  return dates.map((date, i) => ({ date, signal: triadAt(person, date, i === 0 ? now : middayOf(date, zone, tzOffsetMinutes)).signal }));
}
