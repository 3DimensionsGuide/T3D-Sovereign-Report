import { useState } from 'react';
import { CHECK_ORDER } from '@/lib/practiceLamps';
import type { PracticeData, PracticeStep } from '@/lib/practiceTypes';


/**
 * One decision on its way through the three checks. Practice holds it, because the glass at the top of the page and
 * the questions below it both read it. It is kept while someone looks at another part of Practice.
 */
export function useDecide(data: PracticeData | null | undefined) {
  const [text, setText] = useState('');
  const [stepIndex, setStepIndex] = useState(-1); // -1 = describe the decision
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const steps: PracticeStep[] = data ? [...data.decide.steps].sort((a, b) => CHECK_ORDER.indexOf(a.key) - CHECK_ORDER.indexOf(b.key)) : [];
  const today = data?.decide.todaySignal ?? null;

  return {
    text, setText, stepIndex, answers, steps, today,
    /** Moving onto the Stoplight check picks today's real signal, unless the person already chose one. */
    goTo: (i: number) => {
      if (steps[i]?.key === 'stoplight' && today && !answers.stoplight) {
        setAnswers((a) => ({ ...a, stoplight: today.choice }));
      }
      setStepIndex(i);
    },
    answer: (key: string, choice: string) => setAnswers((a) => ({ ...a, [key]: choice })),
    reset: () => {
      setText('');
      setStepIndex(-1);
      setAnswers({});
    },
  };
}

export type Decide = ReturnType<typeof useDecide>;
