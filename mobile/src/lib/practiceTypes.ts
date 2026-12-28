export interface PracticeChoice {
  id: string;
  label: string;
}

export interface PracticeStep {
  key: 'vehicle' | 'road' | 'stoplight';
  system: string;
  title: string;
  prompt: string;
  instruction: string;
  signal: string;
  choices: PracticeChoice[];
}

export type VerdictKey = 'proceed' | 'careful' | 'reconsider' | 'wait' | 'decline';

/** Which check asked to wait: the Stoplight, the Authority, or both. */
export type WaitReason = 'timing' | 'authority' | 'both';

export type LightChoice = 'green' | 'yellow' | 'red';

export interface PracticeData {
  type: string | null;
  authority: string | null;
  authorityLabel: string;
  decide: {
    intro: string;
    pace: string;
    revisitDays: number;
    /** Today's Stoplight from the sky, as the Today tab reads it. Older replies may not have it. */
    todaySignal?: { choice: LightChoice; reason: string } | null;
    steps: PracticeStep[];
    verdicts: Record<VerdictKey, { title: string; text: string }>;
    /** Why a decision is on hold. Older replies may not have it. */
    waitText?: Record<WaitReason, string>;
  };
  experiment: {
    title: string;
    premise: string;
    checkins: Array<{ when: 'Morning' | 'Midday' | 'Evening'; question: string }>;
    finale: { title: string; intro: string; prompts: string[] };
  };
}
