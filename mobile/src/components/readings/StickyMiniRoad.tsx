import { MiniRoad } from '@/components/MiniRoad';
import { PinnedSections } from '@/components/ReadingBlocks';

/** The Road reading's pinned bar: the small road drawing beside the section chips. */
export function StickyMiniRoad() {
  return <PinnedSections visual={<MiniRoad />} />;
}
