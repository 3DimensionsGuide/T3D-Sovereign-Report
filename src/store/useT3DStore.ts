'use client';

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { ResultSummary } from '@/lib/app/resultSummary';

export interface CalculationResults {
  leadId: number;
  /** Null until they give one, after the results. */
  email: string | null;
  /** Lets this browser add an email to this chart (src/server/webTokens.ts). */
  emailToken: string | null;
  firstName: string;
  /** The words and values of the results page. */
  summary: ResultSummary;
  /** Where the marketing opt-in stands after the calculation. */
  optInCode?: 'not-requested' | 'sent' | 'failed' | 'already-opted-in';
  /** A signed link to the free chart pages, for someone already on the list (no code needed). */
  sampleUrl?: string;
  astrology:   Record<string, unknown>;
  numerology:  Record<string, unknown>;
  humanDesign: Record<string, unknown>;
}

interface T3DStore {
  currentStep:      number;
  isCalculating:    boolean;
  calculationError: string | null;
  results:          CalculationResults | null;

  // Which product the visitor picked before running the calculator (set
  // from the pricing page's ?product= link via ProductSelectionSync).
  // null means "no explicit choice" — downstream consumers (checkout
  // link, results-page CTA) fall back to the 'sovereign-report' default,
  // same as if this field didn't exist.
  selectedProduct: string | null;

  setCurrentStep:     (step: number) => void;
  setIsCalculating:   (v: boolean) => void;
  setError:           (msg: string | null) => void;
  setResults:         (results: CalculationResults) => void;
  setSelectedProduct: (slug: string | null) => void;
  /** What changes once an email is saved. The chart may move to a lead this person already had. */
  setLeadEmail:       (saved: Pick<CalculationResults, 'leadId' | 'email' | 'emailToken' | 'optInCode' | 'sampleUrl'>) => void;
  reset:              () => void;
}

const initial = {
  currentStep: 1, isCalculating: false,
  calculationError: null, results: null,
  selectedProduct: null,
};

export const useT3DStore = create<T3DStore>()(
  devtools(
    (set) => ({
      ...initial,
      setCurrentStep:     (step)    => set({ currentStep: step }),
      setIsCalculating:   (v)       => set({ isCalculating: v }),
      setError:           (msg)     => set({ calculationError: msg }),
      setResults:         (results) => set({ results, currentStep: 4 }),
      setSelectedProduct: (slug)    => set({ selectedProduct: slug }),
      setLeadEmail:       (saved)   => set((s) => (s.results ? { results: { ...s.results, ...saved } } : {})),
      reset:              ()        => set(initial),
    }),
    { name: 'T3DStore' },
  ),
);
