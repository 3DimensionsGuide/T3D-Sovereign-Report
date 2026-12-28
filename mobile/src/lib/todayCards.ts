/**
 * Which quiet cards sit under the signal on Today, so a new person is never met by a stack of them.
 * Pure code (no React), so the rules can be tested.
 */
export interface TodayCardsInput {
  /** The day the first-week plan began, or null when it has not begun yet. */
  startedOn: string | null;
  today: string;
  /** "Your first week" still has something to show. */
  journeyOpen: boolean;
}

export interface TodayCards {
  /** The daily reminder question. It waits for the second day, when there is a reason to come back. */
  reminder: boolean;
  /** One guided plan at a time: "Your first week" comes first, and "Meet your Triad" follows it. */
  plan: 'journey' | 'triad';
  /** "How did today land?" needs a day that has been lived with the app, so it is not asked on the first one. */
  checkIn: boolean;
}

export function todayCards({ startedOn, today, journeyOpen }: TodayCardsInput): TodayCards {
  const firstDay = startedOn === null || startedOn === today;
  return { reminder: !firstDay, plan: journeyOpen ? 'journey' : 'triad', checkIn: !firstDay };
}
