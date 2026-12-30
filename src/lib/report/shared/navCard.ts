/**
 * What the Navigation Card says. Plain data, kept apart from the page so it can be tested without loading the PDF package.
 */
import type { ReportData } from '../tokens';
import { AUTHORITY_PROTOCOL } from '../tokens';
import { forAuthority } from '../schema/authority';
import { TYPE_CONTENT } from '../section3/hd-content';
import { LIFE_PATH_CONTENT } from '../section4/road-content';

/** One phone screen, in points. A page this narrow fills a phone from edge to edge, so its words show at full size. */
export const CARD = { width: 390, height: 844 } as const;

export interface NavCard {
  vehicle: { answer: string; says: string; facts: [string, string][] };
  road: { answer: string; says: string; facts: [string, string][] };
  stoplight: { answer: string; skies: { name: string; facts: [string, string][] }[] };
  /** In the order a choice is made: the Stoplight, the Road, then the Vehicle decides. */
  decide: { lens: 'stoplight' | 'road' | 'vehicle'; name: string; says: string }[];
  watch: string[];
}

const signOf = (position: string | undefined): string => (!position || position === '—' ? '—' : position.trim().split(' ').pop() ?? '—');
/** Up to the first dash or full stop: the pattern itself, without its explanation. */
const firstThought = (s: string): string => (s.split(/ — |\. /)[0] ?? s).trim().replace(/\.$/, '');

export function navigationCard(data: ReportData): NavCard {
  const type = TYPE_CONTENT[data.hdType] ?? TYPE_CONTENT['Generator']!;
  const path = LIFE_PATH_CONTENT[data.lifePath] ?? LIFE_PATH_CONTENT[1]!;
  const i = data.currentPinnacleIndex;
  const pinnacle = data.pinnacles[i];
  const challenge = data.challenges[i];
  const known = data.risingSign !== '—';
  const rising = (sign: string) => (known ? sign : 'Needs time');
  return {
    vehicle: {
      answer: data.hdType, says: data.hdStrategy,
      facts: [['Authority', data.hdAuthority], ['Profile', data.hdProfile], ['Signature', type.signature]],
    },
    road: {
      answer: `Life Path ${data.lifePathDisplay || data.lifePath}`, says: path.name,
      facts: [['Personal Year', String(data.personalYear)], ['Pinnacle', pinnacle ? String(pinnacle.number) : '—'], ['Challenge', challenge === undefined ? '—' : String(challenge)]],
    },
    stoplight: {
      answer: `${data.sunSign} Sun`,
      skies: [
        { name: 'Tropical', facts: [['Sun', data.sunSign], ['Moon', data.moonSign], ['Rising', rising(data.risingSign)]] },
        { name: 'Sidereal', facts: [['Sun', signOf(data.siderealSun)], ['Moon', signOf(data.siderealMoon)], ['Rising', rising(signOf(data.siderealAsc))]] },
      ],
    },
    decide: [
      { lens: 'stoplight', name: 'Stoplight', says: 'Notice the conditions.' },
      { lens: 'road', name: 'Road', says: 'Place it on your Road.' },
      { lens: 'vehicle', name: 'Vehicle decides', says: forAuthority(AUTHORITY_PROTOCOL, data.hdAuthority).prompt },
    ],
    watch: [`${type.notSelf}: ${firstThought(type.watchFor).replace(/^./, (c) => c.toLowerCase())}.`, `${firstThought(path.shadow)}.`],
  };
}
