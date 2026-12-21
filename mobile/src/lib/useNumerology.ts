import { requestNumerology } from '@/lib/api';
import type { NumerologyDetail } from '@/lib/numerologyTypes';
import { ONE_DAY_MS, READING_CONTENT_VERSION, useCachedLoad } from '@/lib/useCachedLoad';

/** A saved copy opens instantly and works with no signal; it refreshes in the background after a day. */
export function useNumerology(leadId: number | undefined) {
  const result = useCachedLoad<NumerologyDetail>({
    key: leadId ? `numerology|v${READING_CONTENT_VERSION}|${leadId}` : null,
    fetcher: () => requestNumerology(),
    maxAgeMs: ONE_DAY_MS,
  });
  return result;
}
