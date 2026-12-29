import type { TimelineEvent, TimelineResult } from './timelineTypes';
import type { DailySignal, LampState } from './triadTypes';

/**
 * One word per day. The Timeline's days carry the same three-lens reading as Today: the server reads both in one place,
 * and the live day takes the very copy Today is showing.
 */
export function signalOn(data: Pick<TimelineResult, 'daySignals'>, date: string, today: string, live: DailySignal | null): DailySignal | null {
  if (date === today && live) return live;
  return data.daySignals?.find((d) => d.date === date)?.signal ?? null;
}

/** How many days show each word. */
export function countWords(signals: readonly (DailySignal | null)[]): Record<LampState, number> {
  const n: Record<LampState, number> = { go: 0, slow: 0, pause: 0 };
  for (const s of signals) if (s) n[s.overall.state] += 1;
  return n;
}

/**
 * What a single transit is called beside its name. Only the day itself says Go, Slow or Pause, so a transit says how it
 * feels instead. Eclipses, Moon phases and gate changes carry no word.
 */
export function transitFeel(e: Pick<TimelineEvent, 'kind' | 'nature'>): 'easy' | 'friction' | 'neutral' | null {
  if (e.kind !== 'transit' && e.kind !== 'return') return null;
  return e.nature === 'flow' ? 'easy' : e.nature === 'friction' ? 'friction' : 'neutral';
}
