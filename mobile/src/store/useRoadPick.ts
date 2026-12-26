import { create } from 'zustand';

/**
 * Which trail on the Timeline road is picked. It lives here rather than in the Timeline screen so that a tap only
 * updates the road's card and one layer of light, not the whole page behind them.
 */
export const useRoadPick = create<{ picked: string | null; pick: (key: string) => void }>()((set) => ({
  picked: null,
  pick: (picked) => set({ picked }),
}));
