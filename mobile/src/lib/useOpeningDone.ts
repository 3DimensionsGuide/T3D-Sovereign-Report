import { useSyncExternalStore } from 'react';
import { onOpening, openingDone } from '@/lib/openingStage';

/** True once the opening has gone, and for the rest of the time the app is running. */
export function useOpeningDone(): boolean {
  return useSyncExternalStore(onOpening, openingDone, openingDone);
}
