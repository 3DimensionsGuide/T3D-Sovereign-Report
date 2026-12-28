import { RoomLink } from '@/components/RoomLink';
import type { DailyAspect, NatalPointName, SkyBody } from '@/lib/apiTypes';
import { inEffect } from '@/lib/chartLinks';
import { localDateString } from '@/lib/localDate';
import { aspectVerb, bodyName, natalName } from '@/lib/skyText';

/**
 * From a transit to My Chart's wheel. While the transit is in effect its own line is lit. One that has not started, or is
 * over, has no line in today's sky, so the link names and lights the part of the chart it touches instead.
 */
export function TransitLink({ body, natal, aspect, windowStart, windowEnd }: {
  body?: SkyBody; natal?: NatalPointName; aspect?: DailyAspect; windowStart?: string; windowEnd?: string;
}) {
  if (!body || !natal || !aspect) return null;
  const now = inEffect(windowStart, windowEnd, localDateString());
  return (
    <RoomLink
      label={now ? 'See it on your wheel' : `See your ${natalName(natal)} on your wheel`}
      spoken={now ? `See ${bodyName(body)} ${aspectVerb(aspect)} your ${natalName(natal)} on your wheel` : undefined}
      to="/chart"
      params={{ view: 'wheel', point: natal, ...(now ? { transit: body, aspect } : {}) }}
    />
  );
}
