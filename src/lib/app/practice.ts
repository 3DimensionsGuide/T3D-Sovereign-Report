/**
 * Practice content for the T3D app (server-side only).
 *
 * Two things:
 *  - the Decision Protocol: the report's three-step check (the Stoplight,
 *    then the Road, then Authority, which decides), personalised to the person's Authority;
 *  - the Seven-Day Experiment: the report's Type-specific experiment with
 *    three daily check-ins.
 *
 * The app keeps the person's own answers on the phone. This file only
 * supplies the wording. T3D rule: decisions go through Strategy and
 * Authority; the sky is weather. Nothing here tells anyone what to do.
 */

import { AUTHORITY_PROTOCOL, PERSONAL_YEAR_THEMES, TYPE_EXPERIMENT } from '@/lib/report/tokens';
import type { TodayLight } from '@/lib/app/practiceSignal';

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

export interface PracticeData {
  type: string | null;
  authority: string | null;
  authorityLabel: string;
  decide: {
    intro: string;
    pace: string;
    /** Days to wait before looking at an unclear decision again. */
    revisitDays: number;
    /** Today's Stoplight, read from the sky as the Today tab reads it; null when the chart lacks the data. */
    todaySignal: TodayLight | null;
    steps: PracticeStep[];
    verdicts: Record<VerdictKey, { title: string; text: string }>;
    /** Why a decision is on hold, by which check asked for it. Older apps show the `wait` verdict's own text. */
    waitText: Record<'timing' | 'authority' | 'both', string>;
  };
  experiment: {
    title: string;
    premise: string;
    checkins: Array<{ when: 'Morning' | 'Midday' | 'Evening'; question: string }>;
    finale: { title: string; intro: string; prompts: string[] };
  };
}

const AUTHORITY_ORDER = ['Sacral', 'Emotional', 'Splenic', 'Self-Projected', 'Ego', 'Mental', 'Lunar', 'None'] as const;

export function pickAuthorityKey(authority: string | null): (typeof AUTHORITY_ORDER)[number] | null {
  if (!authority) return null;
  const a = authority.toLowerCase();
  return AUTHORITY_ORDER.find((k) => a.includes(k.toLowerCase())) ?? null;
}

const PACE: Record<string, { text: string; days: number }> = {
  Sacral: { text: 'Your answer comes in the moment. Ask a plain yes-or-no question and notice the response before your mind joins in.', days: 0 },
  Emotional: { text: 'Your clarity comes over time. Give a decision at least one full emotional wave, often a night or more, before you commit.', days: 2 },
  Splenic: { text: 'Your signal comes once, in the first moment, and is quiet. Do not wait for a second one; retrieve the first.', days: 0 },
  'Self-Projected': { text: 'Your clarity comes through your own voice. Say it aloud to someone who will listen without advising.', days: 0 },
  Ego: { text: 'Your clarity comes from your own willpower. Ask what you want, not what you should want.', days: 0 },
  Mental: { text: 'Your clarity comes from sounding it out in different places and conversations, over a few days.', days: 3 },
  Lunar: { text: 'Your clarity comes across a lunar cycle, about 28 days. Let a big decision sit through it.', days: 28 },
  None: { text: 'Your clarity comes from sampling different environments and conversations over time.', days: 3 },
};

const ROAD_CHOICES: PracticeChoice[] = [
  { id: 'toward', label: 'It moves toward my path' },
  { id: 'unsure', label: 'I am not sure' },
  { id: 'away', label: 'It moves away from my path' },
];

const LIGHT_CHOICES: PracticeChoice[] = [
  { id: 'green', label: 'Green: conditions support movement' },
  { id: 'yellow', label: 'Yellow: proceed with awareness' },
  { id: 'red', label: 'Red: wait for the signal to change' },
];

const VEHICLE_CHOICES: PracticeChoice[] = [
  { id: 'yes', label: 'A clear yes' },
  { id: 'unclear', label: 'Not clear yet' },
  { id: 'no', label: 'A clear no' },
];

/**
 * App-only wording for an Authority check where the report's instruction says the same thing twice as the
 * signal line under it. The PDF keeps the report's own wording.
 */
const APP_INSTRUCTION: Partial<Record<(typeof AUTHORITY_ORDER)[number], string>> = {
  Sacral: 'Before reasoning through the decision, notice your body\'s immediate response. Not a thought, a sensation.',
};

const LIGHT_MEANINGS = 'Green means conditions support movement. Yellow means proceed with awareness. Red means wait for the signal to change.';

/** "Your Personal Year 4 is a Year of Building and Foundation: discipline, structure and steady work are rewarded this year." */
function personalYearLine(py: number): string | null {
  const theme = PERSONAL_YEAR_THEMES[py];
  if (!theme) return null;
  const essence = theme.essence.replace(/, and /g, ' and ');
  return `Your Personal Year ${py} is a ${theme.title}: ${essence.charAt(0).toLowerCase()}${essence.slice(1)}`;
}

/**
 * The app's own Seven-Day Experiment wording for the two Sacral Types. A Manifesting Generator responds
 * and then initiates, and an Emotional Authority waits for clarity, so the premise follows Type and
 * Authority. The PDF keeps TYPE_EXPERIMENT as it is.
 */
const APP_EXPERIMENT: Record<'Manifesting Generator' | 'Generator', { sacral: string; emotional: string; checkins: string[] }> = {
  'Manifesting Generator': {
    sacral:
      'For seven days, practice the move your design is built on: respond first, then act. Before committing to anything new, such as a project, a conversation or a plan, pause and locate your Sacral response. Not a thought. A body signal. A full yes or the absence of one. When the yes is there, move, and skip the steps your gut says are unnecessary.',
    emotional:
      'For seven days, practice the move your design is built on: respond first, then act. Before committing to anything new, such as a project, a conversation or a plan, pause and notice your Sacral response, then give it time. Let it settle across your emotional wave, and commit only when the answer still feels clear. Once it does, move, and skip the steps that feel unnecessary.',
    checkins: [
      'Morning: What is showing up today that I could respond to before I act?',
      'Midday: Where did I start something before I had a response to it?',
      'Evening: What felt genuinely lit up? What felt like effort against friction?',
    ],
  },
  Generator: {
    sacral:
      'For seven days, commit to responding rather than initiating. Each time something appears in your environment, such as an opportunity, a question or a request, notice your Sacral response before your mind has a chance to override it.',
    emotional:
      'For seven days, commit to responding rather than initiating. Each time something appears in your environment, such as an opportunity, a question or a request, notice your Sacral response, then give it time. Let it settle across your emotional wave before you say yes.',
    checkins: [
      'Morning: What is showing up today that I could respond to?',
      'Midday: Did I say yes from genuine enthusiasm, or from obligation?',
      'Evening: What drained me? What energized me? Note the pattern.',
    ],
  },
};

export function experimentFor(typeKey: string, authorityKey: string | null): { title: string; premise: string; checkins: string[] } {
  const base = TYPE_EXPERIMENT[typeKey] ?? TYPE_EXPERIMENT['Generator']!;
  const app = typeKey === 'Manifesting Generator' || typeKey === 'Generator' ? APP_EXPERIMENT[typeKey] : null;
  if (!app) return base;
  return { title: base.title, premise: authorityKey === 'Emotional' ? app.emotional : app.sacral, checkins: app.checkins };
}

export function buildPractice(
  vehicle: { type: string | null; authority: string | null },
  context: { lifePath: number | null; personalYear: number | null; sunSign: string | null; todaySignal?: TodayLight | null },
): PracticeData {
  const key = pickAuthorityKey(vehicle.authority);
  const protocol = AUTHORITY_PROTOCOL[key ?? 'Sacral'] ?? AUTHORITY_PROTOCOL['Sacral']!;
  const pace = PACE[key ?? 'Sacral'] ?? PACE['Sacral']!;

  const lp = context.lifePath;
  const py = context.personalYear;
  const sun = context.sunSign;

  const yearLine = py ? personalYearLine(py) : null;
  const roadInstruction = [
    lp
      ? `Your Life Path ${lp} has a direction, a kind of question your life keeps asking. Does this decision move toward that question or away from it?`
      : 'Your numbers describe a direction, a kind of question your life keeps asking. Does this decision move toward that question or away from it?',
    yearLine ?? (py ? `In a Personal Year ${py}, what is this year asking for?` : null),
  ].filter(Boolean).join(' ');

  // Today's signal box shows the real light, and the answer buttons say what each colour means, so the
  // colour meanings only appear when there is no signal box (or no Sun sign to say instead).
  const todaySignal = context.todaySignal ?? null;
  const stoplightInstruction = [
    sun ? `Your ${sun} Sun shapes how you meet decisions by nature.` : null,
    !sun || !todaySignal ? LIGHT_MEANINGS : null,
  ].filter(Boolean).join(' ');

  const typeKey = Object.keys(TYPE_EXPERIMENT).find((k) => k.toLowerCase() === (vehicle.type ?? '').toLowerCase()) ?? 'Generator';
  const experiment = experimentFor(typeKey, key);
  const whens = ['Morning', 'Midday', 'Evening'] as const;

  return {
    type: vehicle.type,
    authority: vehicle.authority,
    authorityLabel: vehicle.authority ? `${vehicle.authority} Authority` : 'Your Authority',
    decide: {
      intro: 'When you have to choose, run it through three checks in this order. The Stoplight and the Road come first because they are context. Your Authority comes last because it decides.',
      pace: pace.text,
      revisitDays: pace.days,
      todaySignal,
      steps: [
        {
          key: 'stoplight',
          system: 'THE STOPLIGHT',
          title: 'Read the current signal',
          prompt: 'What are the current conditions signaling?',
          instruction: stoplightInstruction,
          signal: 'Timing is not an excuse to avoid. It is information about when effort will meet the least resistance.',
          choices: LIGHT_CHOICES,
        },
        {
          key: 'road',
          system: 'THE ROAD',
          title: 'Run the pattern check',
          prompt: 'Does this choice align with where your numbers are pointing?',
          instruction: roadInstruction,
          signal: 'Alignment feels like a deepening. Misalignment often arrives as a quiet sense of going against the grain.',
          choices: ROAD_CHOICES,
        },
        {
          key: 'vehicle',
          system: 'THE VEHICLE',
          title: 'Let your Authority decide',
          prompt: protocol.prompt,
          instruction: (key && APP_INSTRUCTION[key]) ?? protocol.instruction,
          signal: protocol.signal,
          choices: VEHICLE_CHOICES,
        },
      ],
      verdicts: {
        proceed: {
          title: 'Your checks line up',
          text: 'Your Authority gave a clear yes, and neither the Road nor the Stoplight argues against it. This is a decision you can commit to.',
        },
        careful: {
          title: 'Go carefully',
          text: 'Your Authority gave a clear yes, so this is still a yes. The Road or the Stoplight showed Slow, so go at a steady pace and keep an eye on that part as you move.',
        },
        reconsider: {
          title: 'Your Authority says yes, your Road says look again',
          text: 'Your Authority is clear, but the choice may pull away from your direction. Ask what the yes is really for before you commit.',
        },
        wait: {
          title: 'Hold this one for now',
          text: 'Either your Authority is not clear yet, or the timing is red. Waiting is part of the process, not a failure of it. Come back to it when the signal changes.',
        },
        decline: {
          title: 'Your Authority says no',
          text: 'A clear no from your Authority is an answer. It does not need a justification to be valid.',
        },
      },
      waitText: {
        timing: 'Your Authority gave a clear yes, but the timing is red. Waiting is part of the process, not a failure of it. Come back to it when the signal changes.',
        authority: 'Your Authority is not clear yet. Waiting is part of the process, not a failure of it. Come back to it when your answer is clear.',
        both: 'Your Authority is not clear yet, and the timing is red. Waiting is part of the process, not a failure of it. Come back to it when your answer is clear.',
      },
    },
    experiment: {
      title: experiment.title,
      premise: experiment.premise,
      checkins: experiment.checkins.map((raw, i) => ({
        when: whens[i] ?? 'Evening',
        question: raw.replace(/^(Morning|Midday|Evening):\s*/, ''),
      })),
      finale: {
        title: 'Look back at the week',
        intro: 'After seven days, notice what shifted. That is more useful data than any insight written in a report.',
        prompts: [
          'What did you notice most about how you make decisions?',
          'Where did following your Strategy and Authority make things easier?',
          'Where did you override them, and what happened?',
        ],
      },
    },
  };
}
