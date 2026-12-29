import { requestTimeline } from '@/lib/api';
import type { TimelineResult } from '@/lib/timelineTypes';
import { localDateString } from '@/lib/localDate';
import { FOREVER, useCachedLoad } from '@/lib/useCachedLoad';
import { useLocalDate } from '@/lib/useLocalDate';

export { localDateString };

/**
 * Bump when the server adds something to the timeline, so a copy saved before that is not reused for the rest of the day.
 * v2: the Sun's gate(s) today for the Vehicle lens.
 * v10: slow-transit dates solved to the day instead of read off a two-day grid.
 * v11: Go, Slow or Pause for every day, the same as Today.
 */
const CACHE_VERSION = 11;

/** The next stretch of days. One copy per chart per day, kept on the phone, and it moves to the new day by itself. */
export function useTimeline(leadId: number | undefined, days = 60) {
  const day = useLocalDate();
  return useCachedLoad<TimelineResult>({
    key: leadId ? `timeline|v${CACHE_VERSION}|${leadId}|${day}|${days}` : null,
    fetcher: () =>
      requestTimeline({
        localDate: localDateString(),
        tzOffsetMinutes: new Date().getTimezoneOffset(),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        days,
      }),
    maxAgeMs: FOREVER,
    isCurrent: (t) => t.daySignals !== undefined,
  });
}
