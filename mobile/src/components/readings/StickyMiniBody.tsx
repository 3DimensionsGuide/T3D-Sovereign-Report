import { MiniBody } from '@/components/MiniBody';
import { PinnedSections } from '@/components/ReadingBlocks';
import { useChartData } from '@/lib/useChartData';
import { useT3DStore } from '@/store/useT3DStore';

/** The Vehicle reading's pinned bar: a small bodygraph that lights the center being read, beside the section chips. */
export function StickyMiniBody({ focusId }: { focusId: string | null }) {
  const chart = useT3DStore((s) => s.chart);
  const hd = useChartData(chart?.leadId).data?.humanDesign;
  return <PinnedSections visual={hd ? <MiniBody definedCenters={hd.definedCenters} height={44} focusId={focusId} /> : null} />;
}
