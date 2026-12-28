import { RoomLink } from '@/components/RoomLink';
import type { DailyAspect, NatalPointName, SkyBody } from '@/lib/apiTypes';
import { inEffect } from '@/lib/chartLinks';
import { decideParams, type Transit } from '@/lib/decideLink';
import { localDateString } from '@/lib/localDate';
import { aspectVerb, bodyName, natalName } from '@/lib/skyText';
import { usePremium } from '@/lib/usePremium';

/**
 * From a transit to My Chart's wheel. While the transit is in effect its own line is lit. One that has not started, or is
 * over, has no line in today's sky, so the link names and lights the part of the chart it touches instead.
 */
export function TransitLink({ body, natal, aspect, windowStart, windowEnd, small }: {
  body?: SkyBody; natal?: NatalPointName; aspect?: DailyAspect; windowStart?: string; windowEnd?: string; small?: boolean;
}) {
  if (!body || !natal || !aspect) return null;
  const now = inEffect(windowStart, windowEnd, localDateString());
  return (
    <RoomLink
      small={small}
      label={now ? 'See it on your wheel' : `See your ${natalName(natal)} on your wheel`}
      spoken={now ? `See ${bodyName(body)} ${aspectVerb(aspect)} your ${natalName(natal)} on your wheel` : undefined}
      to="/chart"
      params={{ view: 'wheel', point: natal, ...(now ? { transit: body, aspect } : {}) }}
    />
  );
}

/** From a transit in effect to Practice's Decide, which shows it at the Stoplight check. Left out where Practice is locked. */
export function DecideLink({ transit }: { transit: Transit }) {
  if (!usePremium()) return null;
  return (
    <RoomLink
      small
      label="Weigh a decision"
      spoken={`Weigh a decision with ${bodyName(transit.body)} ${aspectVerb(transit.aspect)} your ${natalName(transit.natal)} in view`}
      to="/practice"
      params={decideParams(transit)}
    />
  );
}
