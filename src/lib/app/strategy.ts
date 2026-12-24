/**
 * One wording for each Type's Strategy, everywhere a person can read it.
 *
 * The chart calculator stores its own short phrasing ("Wait to respond, then inform"), while the
 * Readings, the report and the glossary use the founder-approved wording in TYPE_CONTENT
 * ("To Respond — then initiate"). Every screen that shows a Strategy now asks here, so the app,
 * the website's results and the PDF all say the same thing. The stored chart is left as it is, so
 * no saved record has to be recalculated.
 */
import { TYPE_CONTENT } from '@/lib/report/section3/hd-content';

export function strategyFor(type: string | null | undefined, fallback?: string | null): string | null {
  return (type ? TYPE_CONTENT[type]?.strategy : undefined) ?? fallback ?? null;
}
