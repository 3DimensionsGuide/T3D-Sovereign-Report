/**
 * What the "at a Glance" page says about a reader: one answer per lens, and five facts under each. Plain data, kept
 * apart from the page so it can be tested without loading the PDF package.
 */

import type { ReportData } from '../tokens';
import { calculateDefinition } from '../tokens';

export interface GlanceLens { lens: 'vehicle' | 'road' | 'stoplight'; name: string; asks: string; answer: string; rows: [string, string][] }

const signOf = (position: string | undefined): string => (!position || position === '—' ? '—' : position.trim().split(' ').pop() ?? '—');
const rising = (sign: string | undefined): string => (!sign || sign === '—' ? 'Needs birth time' : sign);
const plain = (s: string): string => s || '—';

/** `depth` picks the facts: the Base Report's own, or the ones the Advanced Report goes on to open up. */
export function glance(data: ReportData, depth: 'base' | 'advanced' = 'base'): GlanceLens[] {
  const pinnacle = data.pinnacles[data.currentPinnacleIndex];
  const challenge = data.challenges[data.currentPinnacleIndex];
  const now: [string, string][] = [
    ['Current Pinnacle', pinnacle ? String(pinnacle.number) : '—'],
    ['Current Challenge', challenge === undefined ? '—' : String(challenge)],
  ];
  const deep = depth === 'advanced';
  return [
    {
      lens: 'vehicle', name: 'The Vehicle', asks: 'How you are built', answer: data.hdType,
      rows: deep
        ? [
            ['Authority', plain(data.hdAuthority)],
            ['Profile', plain(data.hdProfile)],
            ['Definition', calculateDefinition(data.hdDefinedCenters, data.hdChannels).type],
            ['Channels', String(data.hdChannels.length)],
            ['Gates', String(new Set(data.hdActiveGates.map((g) => g.gate)).size)],
          ]
        : [
            ['Authority', plain(data.hdAuthority)],
            ['Profile', plain(data.hdProfile)],
            ['Defined Centers', `${data.hdDefinedCenters.length} of 9`],
            ['Channels', String(data.hdChannels.length)],
            ['Strategy', plain(data.hdStrategy)],
          ],
    },
    {
      lens: 'road', name: 'The Road', asks: 'What you are learning', answer: `Life Path ${data.lifePathDisplay || data.lifePath}`,
      rows: deep
        ? [
            ['Destiny', data.hasFullName ? String(data.destiny) : '—'],
            ['Soul Urge', data.hasFullName ? String(data.soulUrge) : '—'],
            ['Personality', data.hasFullName ? String(data.personality) : '—'],
            ...now,
          ]
        : [
            ['Birthday', data.birthdayDisplay || String(data.birthdayNumber)],
            ['Attitude', data.attitudeDisplay || String(data.attitudeNumber)],
            ['Personal Year', String(data.personalYear)],
            ...now,
          ],
    },
    {
      lens: 'stoplight', name: 'The Stoplight', asks: 'The sky you were born under', answer: `${data.sunSign} Sun`,
      rows: deep
        ? [
            ['Moon', data.moonSign],
            ['Rising', rising(data.risingSign)],
            ['Mercury', signOf(data.tropicalMercury)],
            ['Venus', signOf(data.tropicalVenus)],
            ['Mars', signOf(data.tropicalMars)],
          ]
        : [
            ['Moon', data.moonSign],
            ['Rising', rising(data.risingSign)],
            ['Sidereal Sun', signOf(data.siderealSun)],
            ['Sidereal Moon', signOf(data.siderealMoon)],
            ['Sidereal Rising', rising(signOf(data.siderealAsc))],
          ],
    },
  ];
}
