import { MiniWheel } from '@/components/MiniWheel';
import { PinnedSections } from '@/components/ReadingBlocks';
import { useT3DStore } from '@/store/useT3DStore';

/** The Stoplight reading's pinned bar: the small birth-sky wheel beside the section chips. */
export function StickyMiniWheel() {
  const astro = useT3DStore((s) => s.chart?.astrology);
  return <PinnedSections visual={astro ? <MiniWheel astro={astro} size={40} /> : null} />;
}
