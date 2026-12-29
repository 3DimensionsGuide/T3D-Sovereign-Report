import type { DailySignal } from '@/lib/triadTypes';
import type { DayNumberMeaning } from '@/lib/dayNumerologyTypes';
/** Shapes returned by POST /api/app/timeline (mirrors the server's timeline.ts). */
import type { AspectNature, DailyAspect, NatalPointName, SkyBody } from '@/lib/api';

export type TimelineKind = 'lunation' | 'eclipse' | 'station' | 'ingress' | 'transit' | 'return' | 'gate';

export interface TimelineEvent {
  id: string;
  at: string;
  kind: TimelineKind;
  title: string;
  detail: string;
  body?: SkyBody;
  natal?: NatalPointName;
  aspect?: DailyAspect;
  nature: AspectNature;
  house?: number;
  position?: string;
  lord?: boolean;
  profectedHouse?: boolean;
  windowStart?: string;
  windowEnd?: string;
  peakStart?: string;
  peakEnd?: string;
  retrograde?: boolean;
  /** Gate changes (kind 'gate'). */
  gate?: number;
  line?: number;
  contact?: 'electromagnetic' | 'companionship' | 'compromise' | 'amplified' | 'flavor';
  channel?: string;
  until?: string;
}

export interface ActiveSeason {
  body: SkyBody;
  natal: NatalPointName;
  aspect: DailyAspect;
  nature: AspectNature;
  orb: number;
  windowStart: string;
  windowEnd: string;
  exactAt: string[];
  closest: { at: string; orb: number };
  lord: boolean;
}

export interface Profection {
  age: number;
  house: number;
  sign: string;
  lord: SkyBody;
  startsOn: string;
  endsOn: string;
}

export interface PersonalDay {
  date: string;
  year: number;
  month: number;
  day: number;
}

export interface CycleWindow {
  label: string;
  number: number;
  startAge: number;
  endAge: number | null;
  startsOn: string;
  endsOn: string | null;
  theme?: string;
  terrain: string;
  skill?: string;
  reframe?: string;
}

export interface YearAhead {
  age: number;
  startsOn: string;
  endsOn: string;
  summary: string;
  chapter: {
    items: { name: string; when: 'now' | 'next'; ages: string; text: string }[];
    none: string;
  };
  topic: {
    house: number;
    houseName: string;
    sign: string;
    lord: string;
    theme: string;
    lordQuote: string | null;
  };
  pace: { personalYear: number | null; word: string | null; line: string | null; universalYear: number };
  closing: string;
}

/** One gate the Sun is in today, read against the person's chart (built on the server). */
export interface GateToday {
  gate: number;
  line: number;
  name: string;
  meaning: string;
  center: string;
  /** When the Sun enters this gate today; null when it was already here at the start of the day. */
  from: string | null;
  until: string;
  contact: 'electromagnetic' | 'companionship' | 'compromise' | 'amplified' | 'flavor';
  channel: string | null;
  meets: string;
  advice: string;
  reading: { theme: string; shadow: string; guidance: string };
}

export interface MoonChannel {
  gate: number;
  name: string;
  center: string;
  channel: string;
  channelName: string;
  from: string | null;
  until: string;
  reading: { theme: string; shadow: string; guidance: string };
}

export interface GateTodayResult {
  gates: GateToday[];
  /** The stretches today when the Moon completes one of the person's channels. Optional: older saved copies lack it. */
  moon?: MoonChannel[];
  strategy: string | null;
  authority: string | null;
}

export interface GateDay {
  dayIndex: number;
  gates: GateToday[];
  moon?: MoonChannel[];
}

export interface MoonDaySegment {
  sign: string;
  house: number;
  houseName: string;
  houseTheme: string;
  from: string | null;
  until: string;
  reading: { theme: string; shadow: string; guidance: string };
}

export interface MoonDay {
  dayIndex: number;
  segments: MoonDaySegment[];
}

export interface TimelineResult {
  from: string;
  to: string;
  events: TimelineEvent[];
  seasons: ActiveSeason[];
  profection: Profection;
  universalYear: number;
  personal: PersonalDay[];
  pinnacle: { current: CycleWindow; next: CycleWindow | null };
  challenge: { current: CycleWindow; next: CycleWindow | null };
  numberMeanings: Record<number, { word: string; line: string }>;
  /** Full Personal Day readings by number. Optional: older saved copies do not have it. */
  dayMeanings?: Record<number, DayNumberMeaning>;
  reminder: string;
  /** Go, Slow or Pause for each day, lens by lens, as Today shows it. Optional: older saved copies lack it. */
  daySignals?: { date: string; signal: DailySignal }[];
  /** Optional: copies saved before this was added do not have it. */
  yearAhead?: YearAhead;
  /** Optional: absent on older saved copies and on charts with no Human Design gates. */
  gateToday?: GateTodayResult;
  /** Gate readings for the days after today. Absent on older saved copies. */
  gateDays?: GateDay[];
  /** The Moon's sign and house for today and the days ahead. Absent on older saved copies. */
  moonDays?: MoonDay[];
}
