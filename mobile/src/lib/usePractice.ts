import { requestPractice } from '@/lib/api';
import type { PracticeData } from '@/lib/practiceTypes';
import { localDateString } from '@/lib/localDate';
import { FOREVER, useCachedLoad } from '@/lib/useCachedLoad';
import { useLocalDate } from '@/lib/useLocalDate';

/** One reading per chart per day. It loads the new day by itself when the date changes. */
export function usePractice(leadId: number | undefined) {
  const day = useLocalDate();
  const result = useCachedLoad<PracticeData>({
    // v4: today's Stoplight (v2), Go carefully (v2), trimmed check wording (v3), the Moon rule (v4), why a decision waits (v6).
    key: leadId ? `practice|v6|${leadId}|${day}` : null,
    fetcher: () => requestPractice(localDateString()),
    maxAgeMs: FOREVER,
    // A copy saved before the server could say why a decision waits is fetched again.
    isCurrent: (value) => value.decide.waitText !== undefined,
  });
  return result;
}
