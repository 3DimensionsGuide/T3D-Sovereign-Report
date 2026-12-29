import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { localDateString } from '@/lib/localDate';
import { savedLiveBundle } from '@/lib/todayBundle';
import type { DailySignal } from '@/lib/triadTypes';
import { useT3DStore } from '@/store/useT3DStore';

/** The signal Today is showing right now, read from its saved copy each time this screen opens. */
export function useLiveSignal(): DailySignal | null {
  const leadId = useT3DStore((s) => s.chart?.leadId);
  const [signal, setSignal] = useState<DailySignal | null>(null);
  useFocusEffect(useCallback(() => {
    let open = true;
    if (leadId === undefined) return undefined;
    void savedLiveBundle(leadId, localDateString()).then((b) => { if (open) setSignal(b?.triad?.signal ?? null); });
    return () => { open = false; };
  }, [leadId]));
  return signal;
}
