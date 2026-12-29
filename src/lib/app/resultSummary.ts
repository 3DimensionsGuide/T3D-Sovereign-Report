/**
 * What the website shows after the calculator: a picture, a name and one line for each of the three dimensions,
 * then the values with what each one means. Built on the server, so the readings it draws on stay there.
 */
import { LIFE_PATH_CONTENT } from '@/lib/report/section4/road-content';
import type { AstrologyResult, HumanDesignResult, NumerologyResult } from '@/server/engines/types';
import { centerName } from './centerName';
import { channelPath, LIGHT_ORDER } from './glassChart';
import { firstSentence, lifePathLabel, SIGN_LINE, TYPE_LINE } from './openerWords';

export interface ResultRow {
  label: string;
  value: string;
  /** What this value is about, in a few plain words. */
  about: string;
}

interface Dimension {
  title: string;
  line: string;
  /** The three values on the card. */
  rows: ResultRow[];
  /** Everything else, in the fold below the cards. */
  more: ResultRow[];
}

export interface ResultSummary {
  vehicle: Dimension & { centers: string[]; channels: string[] };
  road: Dimension & { number: number };
  stoplight: Dimension & { sign: string };
  /** Said above the cards when no birth time was given; null when it was. */
  timeNote: string | null;
}

const SIGNS = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];

function place(longitude: number): { sign: string; exact: string } {
  const n = ((longitude % 360) + 360) % 360;
  const sign = SIGNS[Math.floor(n / 30)]!;
  const minutes = Math.floor((n % 30) * 60);
  return { sign, exact: `${Math.floor(minutes / 60)}°${String(minutes % 60).padStart(2, '0')}' ${sign}` };
}

export function buildResultSummary(input: {
  humanDesign: Pick<HumanDesignResult, 'type' | 'authority' | 'profile' | 'definedCenters' | 'activeChannels'>;
  strategy: string | null;
  numerology: Pick<NumerologyResult, 'lifePath' | 'destiny' | 'personality' | 'soulUrge' | 'hiddenPassion' | 'karmicLessons'>;
  /** The Life Path as it is worked out, such as "14/5". */
  lifePathDisplay: string;
  astrology: AstrologyResult;
  birthTimeKnown: boolean;
}): ResultSummary {
  const { humanDesign: hd, numerology: num, astrology: ast, birthTimeKnown } = input;
  const reading = LIFE_PATH_CONTENT[num.lifePath];
  const sun = place(ast.tropical.sun.longitude);
  const moon = place(ast.tropical.moon.longitude);
  const rising = place(ast.tropical.houses.ascendant);
  const starSun = place(ast.sidereal.sun.longitude);
  const starRising = place(ast.sidereal.houses.ascendant);
  const needsTime = 'Needs your birth time';
  const centers = LIGHT_ORDER.filter((id) => hd.definedCenters.includes(id));

  return {
    vehicle: {
      title: hd.type,
      line: TYPE_LINE[hd.type] ?? '',
      centers,
      channels: hd.activeChannels.map((c) => channelPath(c.gates[0], c.gates[1])).filter(Boolean),
      rows: [
        { label: 'Authority', value: hd.authority, about: 'Where your best decisions come from.' },
        { label: 'Profile', value: hd.profile, about: 'The two lines that describe your role.' },
        { label: 'Strategy', value: input.strategy ?? '—', about: 'How your Type is built to meet life.' },
      ],
      more: [
        {
          label: 'Defined Centers',
          value: centers.length ? [...centers].reverse().map((c) => centerName(c).replace(/ Center$/, '')).join(', ') : 'None',
          about: 'The parts lit in your Bodygraph, where your energy is steady.',
        },
        {
          label: 'Defined channels',
          value: hd.activeChannels.length ? hd.activeChannels.map((c) => `${Math.min(...c.gates)}-${Math.max(...c.gates)}`).join(', ') : 'None',
          about: 'Two gates that join two Centers.',
        },
      ],
    },
    road: {
      title: lifePathLabel(num.lifePath, input.lifePathDisplay),
      line: reading ? `${reading.name}. ${firstSentence(reading.plain)}` : '',
      number: num.lifePath,
      rows: [
        { label: 'Destiny', value: String(num.destiny), about: 'What you are here to do and develop.' },
        { label: 'Soul Urge', value: String(num.soulUrge), about: 'What you want at your core.' },
        { label: 'Hidden Passion', value: String(num.hiddenPassion), about: 'The energy you use most.' },
      ],
      more: [
        { label: 'Personality', value: String(num.personality), about: 'How others first experience you.' },
        { label: 'Karmic Lessons', value: num.karmicLessons.length ? num.karmicLessons.join(', ') : 'None', about: 'Numbers missing from your name.' },
      ],
    },
    stoplight: {
      title: `Sun in ${sun.sign}`,
      line: SIGN_LINE[sun.sign] ?? '',
      sign: sun.sign,
      rows: [
        { label: 'Moon', value: moon.sign, about: 'Your emotional needs and instincts.' },
        { label: 'Rising', value: birthTimeKnown ? rising.sign : needsTime, about: 'How you meet the world.' },
        { label: 'Sidereal Sun', value: starSun.sign, about: 'Your Sun measured from the stars.' },
      ],
      more: [
        { label: 'Tropical Sun', value: sun.exact, about: 'Measured from the seasons.' },
        ...(birthTimeKnown ? [{ label: 'Tropical Moon', value: moon.exact, about: 'Measured from the seasons.' }] : []),
        ...(birthTimeKnown ? [{ label: 'Tropical Rising', value: rising.exact, about: 'Measured from the seasons.' }] : []),
        { label: 'Sidereal Sun', value: starSun.exact, about: 'Measured from the stars.' },
        ...(birthTimeKnown ? [{ label: 'Sidereal Rising', value: starRising.exact, about: 'Measured from the stars.' }] : []),
        { label: 'Houses', value: 'Whole Sign', about: 'Each house is one full sign.' },
      ],
    },
    timeNote: birthTimeKnown ? null
      : 'You did not give a birth time, so this was worked out from noon. Your Life Path and name numbers do not depend on it. Your Rising sign needs the real time, and your Type, Authority, Profile and Moon could change with it.',
  };
}
