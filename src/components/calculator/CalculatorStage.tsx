'use client';

/**
 * Holds the calculator panel, and gives its place to the results once there are some.
 * The panel stays mounted underneath, so going back keeps everything the person typed.
 */

import { useEffect, useRef, type ReactNode } from 'react';
import { useT3DStore } from '@/store/useT3DStore';
import ResultsDashboard from './ResultsDashboard';

export default function CalculatorStage({ children }: { children: ReactNode }) {
  const shown = useT3DStore((s) => s.results !== null);
  const box = useRef<HTMLDivElement>(null);
  const before = useRef(shown);

  // The results are a different height from the form, so the page would stay wherever the form's button was.
  // Only on a change: coming back to the home page with results already there must not pull anyone down to them.
  useEffect(() => {
    if (before.current === shown) return;
    before.current = shown;
    box.current?.closest('section')?.scrollIntoView({ block: 'start', behavior: 'instant' });
    if (shown) document.getElementById('results-title')?.focus({ preventScroll: true });
  }, [shown]);

  return (
    <div ref={box}>
      <div hidden={shown}>{children}</div>
      {shown && <ResultsDashboard />}
    </div>
  );
}
