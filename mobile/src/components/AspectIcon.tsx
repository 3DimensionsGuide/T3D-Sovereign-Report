import { FeelMark, type FeelKind } from '@/components/Lens';

/**
 * Which feel an aspect's nature is, so the shape, the ring around it and anything else that
 * wants to say the same thing all say it the same way. A conjunction is neither flowing nor
 * frictional — what it does depends on the two planets — so it reads as neutral.
 */
export const FEEL_SIGNAL: Record<string, FeelKind> = {
  easy: 'flow',
  challenging: 'friction',
  blend: 'neutral',
};

export function feelSignal(feel: string): FeelKind {
  return FEEL_SIGNAL[feel] ?? 'neutral';
}

/**
 * The shape for an aspect, the same as for a transit: a wave for an easy angle, a zigzag for a hard one and two
 * overlapping circles for a blend. Its color is never the lens red, which sat too close to friction's coral for the two
 * to be told apart down a list. The words are always written beside it.
 */
export function AspectIcon({ feel, size = 26 }: { feel: string; size?: number }) {
  return <FeelMark kind={feelSignal(feel)} size={size} />;
}
