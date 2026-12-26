/**
 * Daily Triad reading for the T3D app's Today screen (server-side only).
 *
 * One frame across the three systems: the Vehicle (Strategy and Authority),
 * the Road (today's Personal Day) and the Stoplight (the Moon and the
 * tightest transit). It is a frame for deciding, never an instruction.
 * T3D rule: the sky is weather and the decision goes through Strategy and
 * Authority.
 */

import { HOUSE_THEMES } from '@/lib/report/advanced/stoplight/transits-content';
import { buildTransitCard, pickAuthorityContent, pickTypeContent } from '@/lib/app/transitCard';
import type { DayNumerology } from '@/server/engines/dayNumerology';
import type { DailySkyResult } from '@/server/engines/dailySky';
import { cardInput, moonNote, pickLead } from '@/lib/app/skyLead';
import { buildDailySignal, type DailySignal, type VehicleGateData } from '@/lib/app/signal';
import { withArticle } from './article';
import { notSelfCue } from '@/lib/report/section3/hd-content';

export interface TriadToday {
  vehicle: {
    heading: string;
    strategy: string | null;
    authority: string | null;
    cue: string | null;
  };
  road: {
    numberText: string;
    label: string;
    theme: string;
    leanIn: string;
    watchFor: string;
    universalLabel: string;
  };
  stoplight: {
    moon: string;
    lead: { title: string; natureLine: string; invitation: string } | null;
    quiet: string | null;
  };
  /** Go, Slow or Pause per lens and overall. Conditions, never a decision. */
  signal: DailySignal;
  frame: string;
  steps: string[];
  closing: string;
}

function ordinal(n: number): string {
  const v = n % 100;
  const suffix = v >= 11 && v <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th';
  return `${n}${suffix}`;
}

function lowerFirst(s: string): string {
  return s ? s.charAt(0).toLowerCase() + s.slice(1) : s;
}

export function buildTriadToday(
  vehicle: { type: string | null; authority: string | null },
  day: DayNumerology,
  sky: DailySkyResult,
  /** "today" for the live day, "this day" when the person is looking at another date. */
  dayWord: 'today' | 'this day' = 'today',
  /** The Vehicle's gate data for the Signal; null when the chart has no Human Design data. */
  gateData: VehicleGateData | null = null,
): TriadToday {
  const typeContent = pickTypeContent(vehicle.type);
  const authContent = pickAuthorityContent(vehicle.authority);

  // A brief Moon contact does not lead over a slower planet's contact; it is acknowledged instead.
  const { lead: hit, moon } = pickLead(sky.transits);
  const card = hit ? buildTransitCard(cardInput(hit), { type: null, authority: null }) : null;

  const p = day.personal;
  const numberText = p.root ? `${p.number}/${p.root}` : String(p.number);
  const moonLine = `The Moon is in ${sky.moon.sign}, moving through your ${ordinal(sky.moon.house)} house: ${lowerFirst(HOUSE_THEMES[sky.moon.house] ?? '')}`;

  const authorityName = authContent?.authority ? `${authContent.authority} Authority` : 'Authority';
  const SKY_PHRASE = {
    flow: 'carrying an easy current',
    friction: 'carrying some friction',
    neutral: 'blending energies',
  } as const;
  const skyWord = hit ? SKY_PHRASE[hit.nature] : 'quiet';

  const strategyStep = typeContent
    ? `Strategy (${typeContent.type}): ${typeContent.strategyPractice}`
    : 'Strategy: begin from your Human Design Strategy, not from the mood of the day.';
  const authorityStep = authContent
    ? `Authority (${authContent.authority}): ${authContent.doList[0]}.`
    : 'Authority: let your inner authority speak before you commit.';

  const signal = buildDailySignal({
    personal: { number: p.number, root: p.root, label: p.label },
    top: hit ? { nature: hit.nature, peak: hit.peak } : null,
    topTitle: card ? card.title : null,
    vehicle: gateData,
    moonNote: moonNote(moon),
  });

  return {
    signal,
    vehicle: {
      heading: typeContent && authContent ? `${typeContent.type} · ${authorityName}` : 'Your Strategy and Authority',
      strategy: typeContent ? typeContent.strategyPractice : null,
      authority: authContent ? `${authContent.doList[0]}.` : null,
      cue: typeContent
        ? `If you notice ${notSelfCue(typeContent.notSelf)}, come back to your Strategy.`
        : null,
    },
    road: {
      numberText,
      label: p.label,
      theme: p.theme,
      leanIn: p.leanIn,
      watchFor: p.watchFor,
      universalLabel: day.universal.label,
    },
    stoplight: {
      moon: moonLine,
      lead: card ? { title: card.title, natureLine: card.natureLine, invitation: card.invitation } : null,
      quiet: card ? null : `The sky is quiet ${dayWord}: no close contacts to your chart.`,
    },
    frame:
      `Let your ${authorityName} lead. Your Personal Day reads as ${p.label}, and the Stoplight is ${skyWord} ${dayWord}. ` +
      'Treat both as information about conditions. The decision itself comes from how your Authority responds.',
    steps: [
      strategyStep,
      authorityStep,
      `Road check: does what you are about to do fit ${withArticle(p.label)} day? Lean in: ${lowerFirst(p.leanIn)}`,
      card
        ? `Sky check: ${card.title}. ${card.invitation}`
        : `Sky check: ${moonLine}`,
    ],
    closing:
      'If your Authority says yes and the Road and the Stoplight are not pushing against it, that is a clear signal to move at your own pace. If only urgency is pushing, that is pressure, not your Authority.',
  };
}
