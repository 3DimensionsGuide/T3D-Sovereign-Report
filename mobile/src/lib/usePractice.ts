import { requestPractice } from '@/lib/api';
import type { PracticeData } from '@/lib/practiceTypes';
import { localDateString } from '@/lib/localDate';
import { FOREVER, useCachedLoad } from '@/lib/useCachedLoad';
import { useLocalDate } from '@/lib/useLocalDate';

/** One reading per chart per day. It loads the new day by itself when the date changes. */
export function usePractice(leadId: number | undefined) {
  const day = useLocalDate();
  const result = useCachedLoad<PracticeData>({
    // v3: today's Stoplight, the "Go carefully" result (v2) and the trimmed check wording (v3).
    key: leadId ? `practice|v3|${leadId}|${day}` : null,
    fetcher: () => requestPractice(localDateString()),
    maxAgeMs: FOREVER,
  });
  return result;
}
