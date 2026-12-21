import { requestStoplight } from '@/lib/api';
import type { StoplightDetail } from '@/lib/stoplightTypes';
import { ONE_DAY_MS, READING_CONTENT_VERSION, useCachedLoad } from '@/lib/useCachedLoad';

/** A saved copy opens instantly and works with no signal; it refreshes in the background after a day. */
export function useStoplight(leadId: number | undefined, birthTimeKnown: boolean) {
  const result = useCachedLoad<StoplightDetail>({
    key: leadId ? `stoplight|v${READING_CONTENT_VERSION}|${leadId}|${birthTimeKnown ? 'time' : 'notime'}` : null,
    fetcher: () => requestStoplight(birthTimeKnown),
    maxAgeMs: ONE_DAY_MS,
  });
  return result;
}
