/**
 * T3D Stoplight Synthesis Engine
 *
 * Generates the Page 30 personalized synthesis of all six astrology placements.
 *
 * Writing brief (per spec):
 *   — 170–200 word personalized interpretation (what the page has room for)
 *   — Tropical lens as lived-experience reference
 *   — Sidereal lens as stellar-reference orientation
 *   — One named harmony (useful across both systems)
 *   — One named productive tension (creates reflection, range, self-awareness)
 *   — No predictions, diagnoses, guarantees, or deterministic claims
 *   — End by directing reader to Human Design Authority
 *   — Clear, warm, eighth-grade reading level
 */

import type { ReportData } from '../tokens';
import { askClaude, reportStandardWording } from '@/server/askClaude';
import { lintText } from './languageGuide';

// ─── Return type ──────────────────────────────────────────────────────────────
export interface StoplightSynthesis {
  thesis:   string;   // one-sentence headline
  body:     string;   // 170–200 words
  harmony: {
    name:        string;   // short label
    description: string;   // 1–2 sentences
  };
  tension: {
    name:        string;
    description: string;
  };
  reminder: string;   // one sentence → return to Authority
  source:  'api' | 'fallback';
  wordCount: number;
}

// ─── System prompt (exact brief from spec) ────────────────────────────────────
const SYSTEM_PROMPT = `You are writing the Stoplight Synthesis for a reader's T3D Sovereign Report.

Write a personalized 170–200 word Stoplight synthesis using the reader's six astrology placements.

STRUCTURE — respond in valid JSON only, no preamble, no markdown fences:
{
  "thesis": "one sentence, 22 words at most — the headline",
  "body": "170–200 words, in one or two paragraphs — the full synthesis",
  "harmony": {
    "name": "short name (3–6 words) for this harmony",
    "description": "1–2 sentences, 35 words at most, describing what appears consistently across both systems"
  },
  "tension": {
    "name": "short name (3–6 words) for this productive tension",
    "description": "1–2 sentences, 35 words at most, describing the difference and its value"
  },
  "reminder": "one sentence, 20 words at most, directing the reader to use their Human Design Authority for the actual decision"
}

WRITING RULES:
— Begin body with one direct thesis sentence.
— Explain the Tropical lens as lived-experience reference.
— Explain the Sidereal lens as stellar-reference orientation.
— Identify one harmony without declaring either chart more authentic.
— Identify one productive tension without declaring either chart false or superficial.
— Do not make predictions, diagnoses, guarantees, or deterministic claims.
— End body by directing the reader to their Human Design Authority.
— Clear, warm T3D language. Eighth-grade reading level.
— The word "journey" is forbidden. No cosmic authority language.
— Name the reader once (their first name) naturally.

Respond ONLY with valid JSON. No other text.`;

// ─── User data prompt ─────────────────────────────────────────────────────────
/** Signs only: a Sun position in degrees gives away the birthday, and the synthesis does not need it. */
export function buildPrompt(data: ReportData & { siderealMoon?: string }): string {
  const unknown = 'Unknown — birth time not confirmed';
  return `READER: {{NAME}}  (write the token {{NAME}} exactly wherever the reader's first name belongs; it is swapped in after writing)
HD AUTHORITY: ${data.hdAuthority}

TROPICAL (seasonal reference):
  Sun:    ${data.sunSign}
  Moon:   ${data.moonSign}
  Rising: ${data.risingSign !== '—' ? data.risingSign : unknown}

SIDEREAL (stellar reference, ${data.ayanamsha ?? 'Lahiri'} ayanamsha):
  Sun:    ${extractSignLocal(data.siderealSun)}
  Moon:   ${extractSignLocal(data.siderealMoon ?? '—')}
  Rising: ${data.siderealAsc !== '—' ? extractSignLocal(data.siderealAsc) : unknown}

Write the Stoplight Synthesis now.`;
}

// ─── Fallback template ────────────────────────────────────────────────────────

const SIGN_ELEMENTS: Record<string, string> = {
  Aries:'Fire', Leo:'Fire', Sagittarius:'Fire',
  Taurus:'Earth', Virgo:'Earth', Capricorn:'Earth',
  Gemini:'Air', Libra:'Air', Aquarius:'Air',
  Cancer:'Water', Scorpio:'Water', Pisces:'Water',
};

const SIGN_MODES: Record<string, string> = {
  Aries:'Cardinal', Cancer:'Cardinal', Libra:'Cardinal', Capricorn:'Cardinal',
  Taurus:'Fixed', Leo:'Fixed', Scorpio:'Fixed', Aquarius:'Fixed',
  Gemini:'Mutable', Virgo:'Mutable', Sagittarius:'Mutable', Pisces:'Mutable',
};

const SIGN_THEMES: Record<string, string> = {
  Aries:'initiation and self-definition', Taurus:'substance and endurance',
  Gemini:'synthesis and perceptual agility', Cancer:'belonging and protection',
  Leo:'presence and self-expression', Virgo:'discernment and precision',
  Libra:'balance and relational intelligence', Scorpio:'depth and transformation',
  Sagittarius:'meaning and expansion', Capricorn:'mastery and earned authority',
  Aquarius:'collective intelligence and independence', Pisces:'permeability and depth',
};

function buildFallback(data: ReportData & { siderealMoon?: string }): StoplightSynthesis {
  const tropSun  = data.sunSign;
  const tropMoon = data.moonSign;
  const sidSun   = extractSignLocal(data.siderealSun);
  const sidMoon  = data.siderealMoon ? extractSignLocal(data.siderealMoon) : '—';

  const tropSunEl  = SIGN_ELEMENTS[tropSun]  ?? 'Fire';
  const sidSunEl   = SIGN_ELEMENTS[sidSun]   ?? 'Earth';
  const tropMoonEl = SIGN_ELEMENTS[tropMoon] ?? 'Fire';
  const sidMoonEl  = SIGN_ELEMENTS[sidMoon]  ?? 'Water';

  const sunSameEl  = tropSunEl === sidSunEl;
  const moonSameEl = tropMoonEl === sidMoonEl;

  const tropSunTheme  = SIGN_THEMES[tropSun]  ?? 'orientation and direction';
  const sidSunTheme   = SIGN_THEMES[sidSun]   ?? 'discernment and pattern';
  const tropMoonTheme = SIGN_THEMES[tropMoon] ?? 'directness and immediacy';
  const sidMoonTheme  = SIGN_THEMES[sidMoon]  ?? 'depth and permeability';

  const thesis = `${data.firstName}'s Tropical ${tropSun} Sun and Sidereal ${sidSun} Sun describe the same solar orientation through two different reference points — one calibrated to lived seasonal experience, one to the longer stellar cycle.`;

  const body = `Two systems, one person. The Tropical lens places your Sun in ${tropSun}, orienting your core identity toward ${tropSunTheme}. This is the seasonal, lived-experience layer — the pattern most likely to show up in your daily navigation. Through the stellar-reference lens, your Sidereal Sun moves to ${sidSun}, where the emphasis shifts toward ${sidSunTheme}. These are not contradictions. They are two angles of reflection on the same solar energy.

Your Moon in Tropical ${tropMoon} shapes what you need emotionally — bringing a quality of ${tropMoonTheme} to how you meet and process experience. The Sidereal lens places your Moon in ${sidMoon}, where ${sidMoonTheme} enters as a second orientation on what nourishes you. Together, they describe a more complete picture than either offers alone.

${sunSameEl ? `Both Sun placements share the ${tropSunEl} element, suggesting a consistent solar quality across reference systems.` : `The shift from ${tropSunEl} (Tropical Sun) to ${sidSunEl} (Sidereal Sun) describes a solar identity that contains both qualities — and invites observation of when each is more active.`}

The Stoplight's role is to surface these patterns for reflection — not to direct your choices. Use your ${data.hdAuthority} Authority to make the actual decision.`;

  const wordsInBody = body.trim().split(/\s+/).length;

  // Harmony — where the two systems agree
  const harmonyName = sunSameEl
    ? `Consistent ${tropSunEl} Solar Quality`
    : `Shared Orientation Toward Care`;

  const harmonyDesc = sunSameEl
    ? `Both your Tropical and Sidereal Sun sit in ${tropSunEl}-element signs, suggesting your solar identity carries a consistent ${tropSunEl.toLowerCase()} quality regardless of which reference system is used.`
    : `Both Sun placements — ${tropSun} and ${sidSun} — describe a person oriented toward quality, care, and considered attention. The expressions differ; the underlying orientation appears consistent.`;

  // Tension — where the systems create useful contrast
  const tensionName = moonSameEl
    ? `Moon in Parallel Expression`
    : `${tropMoonEl} Meets ${sidMoonEl} in the Moon`;

  const tensionDesc = moonSameEl
    ? `Both Moon placements share the ${tropMoonEl} element, offering a consistent emotional signature. The difference in sign invites observation of how that elemental quality expresses across contexts.`
    : `Your Tropical Moon in ${tropMoon} (${tropMoonEl}) and Sidereal Moon in ${sidMoon} (${sidMoonEl}) describe two different emotional orientations — not opposing truths, but a range worth noticing. When you feel ${tropMoonEl.toLowerCase()} energy emotionally and ${sidMoonEl.toLowerCase()} at the same time, that intersection is where your most useful self-knowledge tends to live.`;

  const reminder = `The Stoplight describes conditions and tendencies — your ${data.hdAuthority} Authority is the mechanism you use to navigate them.`;

  return {
    thesis,
    body: body.trim(),
    harmony:  { name: harmonyName,  description: harmonyDesc },
    tension:  { name: tensionName,  description: tensionDesc },
    reminder,
    source:    'fallback',
    wordCount: wordsInBody,
  };
}

function extractSignLocal(formatted: string): string {
  if (!formatted || formatted === '—') return '—';
  const parts = formatted.trim().split(' ');
  return parts[parts.length - 1] ?? '—';
}

// ─── Reading the answer ───────────────────────────────────────────────────────
/** The most words the page has room for. A body much shorter than asked means the answer was cut off. */
const ROOM = { bodyMin: 130, body: 220, callout: 42, line: 28 };

type StoplightText = Pick<StoplightSynthesis, 'thesis' | 'body' | 'harmony' | 'tension' | 'reminder' | 'wordCount'>;

/** Turns the AI's JSON into page text. Throws if any part is missing, so the page never prints half an answer. */
export function readStoplightSynthesis(raw: string): StoplightText {
  const answer = JSON.parse(raw) as Record<string, unknown> | null;
  const text = (from: unknown, key: string, most: number): string => {
    const value = (from as Record<string, unknown> | null | undefined)?.[key];
    if (typeof value !== 'string' || !value.trim()) throw new Error(`"${key}" is missing from the answer`);
    const words = value.trim().split(/\s+/).length;
    if (words > most) throw new Error(`"${key}" is ${words} words, more than the page holds`);
    return value.trim();
  };
  const callout = (key: string) => ({
    name: text(answer?.[key], 'name', 8),
    description: text(answer?.[key], 'description', ROOM.callout),
  });
  const body = text(answer, 'body', ROOM.body);
  const wordCount = body.split(/\s+/).length;
  if (wordCount < ROOM.bodyMin) throw new Error(`"body" is only ${wordCount} words`);
  return {
    thesis: text(answer, 'thesis', ROOM.line),
    body,
    harmony: callout('harmony'),
    tension: callout('tension'),
    reminder: text(answer, 'reminder', ROOM.line),
    wordCount,
  };
}

// ─── Main generator ───────────────────────────────────────────────────────────
export async function generateStoplightSynthesis(
  data: ReportData & { siderealMoon?: string }
): Promise<StoplightSynthesis> {
  try {
    return await askClaude({
      system: SYSTEM_PROMPT,
      prompt: buildPrompt(data),
      read: (answer) => {
        // The answer is JSON, so the name goes in escaped, and any code fence around it comes off.
        const json = answer
          .replace(/^```json\s*/i, '')
          .replace(/```\s*$/, '')
          .split('{{NAME}}').join(JSON.stringify(data.firstName).slice(1, -1));
        const parts = readStoplightSynthesis(json);
        const lint = lintText([parts.thesis, parts.body, parts.harmony.description, parts.tension.description, parts.reminder].join(' '));
        if (!lint.valid) {
          console.warn(`[AI] Stoplight Synthesis: wording to check. ${lint.violations.map((v) => `${v.category}: "${v.found}"`).join('; ')}`);
        }
        return { ...parts, source: 'api' as const };
      },
    });
  } catch (error) {
    await reportStandardWording('Stoplight Synthesis', error);
    return buildFallback(data);
  }
}
