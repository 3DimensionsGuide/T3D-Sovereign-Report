import { requestTriadToday } from '@/lib/api';
import type { TriadToday } from '@/lib/triadTypes';
import { localDateString } from '@/lib/localDate';
import { FOREVER, useCachedLoad } from '@/lib/useCachedLoad';
import { useLocalDate } from '@/lib/useLocalDate';

/** Today's Triad frame for the share card. One saved copy per chart per day. */
export function useTriadToday(leadId: number | undefined) {
  const day = useLocalDate();
  return useCachedLoad<TriadToday>({
    key: leadId ? `triad-share|v2|${leadId}|${day}` : null,
    fetcher: () => requestTriadToday(localDateString()),
    maxAgeMs: FOREVER,
  });
}
