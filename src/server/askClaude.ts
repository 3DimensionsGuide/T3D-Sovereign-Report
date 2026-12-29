/**
 * The one place that calls Claude (Anthropic's AI). Every AI-written report page goes through here, so the key, the
 * model and the limits cannot drift apart between pages.
 *
 * Each page also has standard wording. If the AI cannot be used, the buyer gets that and the report still goes out,
 * which is why the failure has to be reported: nobody would notice it otherwise.
 */

const MODEL = 'claude-sonnet-5-6';

/**
 * This model always thinks before it writes, and the thinking counts toward the limit. A page needs about 500 tokens;
 * the rest is room to think. At 600 in total it ran out before the first word.
 */
const MAX_TOKENS = 8_000;
const TIMEOUT_MS = 45_000;
const TRIES = 2;

/** A failure whose message holds nothing from the reader's chart, so it can be sent to crash reports as it is. */
class AiError extends Error {
  constructor(message: string, readonly tryAgain: boolean) {
    super(message);
  }
}

interface Answer {
  stop_reason?: string;
  content?: { type: string; text?: string }[];
}

async function askOnce(system: string, prompt: string): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new AiError('ANTHROPIC_API_KEY is not set', false);

  let response: Response;
  let answer: Answer;
  try {
    response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      body: JSON.stringify({
        model: MODEL,
        max_tokens: MAX_TOKENS,
        output_config: { effort: 'medium' },
        system,
        messages: [{ role: 'user', content: prompt }],
      }),
    });
    answer = await response.json().catch(() => ({})) as Answer;
  } catch (error) {
    const late = error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError');
    throw new AiError(late ? `no answer within ${TIMEOUT_MS / 1000} seconds` : 'could not reach the AI', true);
  }

  if (!response.ok) {
    const detail = (answer as { error?: { type?: string; message?: string } }).error;
    const busy = response.status === 429 || response.status >= 500;
    throw new AiError(`code ${response.status}: ${detail?.message ?? detail?.type ?? 'no reason given'}`, busy);
  }
  if (answer.stop_reason !== 'end_turn') throw new AiError(`the answer stopped early (${answer.stop_reason})`, true);

  // Thinking arrives as blocks of its own; only the text blocks are the answer.
  const text = (answer.content ?? []).filter((b) => b.type === 'text').map((b) => b.text ?? '').join('\n').trim();
  if (!text) throw new AiError('the answer had no text', true);
  return text;
}

/**
 * Asks Claude and hands the text to `read`, which throws if the page cannot use it. Tries twice. When the page refused
 * the first answer, the second request says why, or the same mistake comes back.
 */
export async function askClaude<T>(ask: { system: string; prompt: string; read: (text: string) => T }): Promise<T> {
  let prompt = ask.prompt;
  for (let attempt = 1; ; attempt++) {
    try {
      return ask.read(await askOnce(ask.system, prompt));
    } catch (error) {
      const fromTheAi = error instanceof AiError;
      if ((fromTheAi && !error.tryAgain) || attempt >= TRIES) throw error;
      if (!fromTheAi) {
        const why = error instanceof SyntaxError ? 'the answer was not valid JSON' : (error as Error).message;
        prompt = `${ask.prompt}\n\nAn earlier draft could not be printed: ${why}. Count your words and stay near the low end of the length asked for.`;
      }
    }
  }
}

export type AiStatus =
  | 'ok'
  | 'missing'      // no key is set
  | 'refused'      // the key has expired or been turned off
  | 'no-model'     // the key works, but the model the reports use is gone
  | 'unreachable'; // no answer; often passes by itself

let okUntil = 0;

/**
 * Asks Anthropic whether the key is good and the model still exists. It is a lookup, so it writes nothing and costs
 * nothing. It cannot see whether there is credit left. A good answer is kept for 10 minutes.
 */
export async function checkAi(now = Date.now()): Promise<AiStatus> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return 'missing';
  if (now < okUntil) return 'ok';
  try {
    const { ok, status } = await fetch(`https://api.anthropic.com/v1/models/${MODEL}`, {
      headers: { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
      signal: AbortSignal.timeout(5_000),
    });
    if (ok) {
      okUntil = now + 10 * 60_000;
      return 'ok';
    }
    if (status === 401 || status === 403) return 'refused';
    return status === 404 ? 'no-model' : 'unreachable';
  } catch {
    return 'unreachable';
  }
}

/** Records that a buyer got the standard wording. Sends the page and the reason to crash reports, never the text. */
export async function reportStandardWording(page: string, error: unknown): Promise<void> {
  console.warn(`[AI] ${page}: using the standard wording. ${error instanceof Error ? error.message : String(error)}`);
  if (process.env.NEXT_RUNTIME !== 'nodejs' || !process.env.SENTRY_DSN) return;
  try {
    const Sentry = await import('@sentry/nextjs');
    const reason = error instanceof AiError ? error.message : 'the answer did not fit the page';
    Sentry.captureMessage(`A report page used the standard wording (${page}): ${reason}`, 'error');
    // The server may be paused as soon as the report is sent.
    await Sentry.flush(2_000);
  } catch {
    // A report must never fail because its warning could not be sent.
  }
}

export interface Passage {
  text: string;
  wordCount: number;
  source: 'api' | 'fallback';
  valid: boolean;
}

interface Check {
  valid: boolean;
  wordCount: number;
  issues: string[];
}

/**
 * What a passage page has room for. Measured on the tightest one, the Stoplight summary: 270 words fit, 280 ran onto a
 * second page. A gap between paragraphs takes about a line, the same as 13 words.
 */
const ROOM = { min: 150, max: 265, gap: 13 };

export function fitsThePage(text: string, words: number): boolean {
  const gaps = text.trim().split(/\n+/).length - 1;
  return words >= ROOM.min && words + gaps * ROOM.gap <= ROOM.max;
}

/** Writes one passage: by AI when possible, otherwise the page's standard wording. The name is put in afterwards. */
export async function writePassage(page: {
  name: string;
  system: string;
  prompt: string;
  firstName: string;
  check: (text: string) => Check;
  standard: () => string;
}): Promise<Passage> {
  try {
    return await askClaude({
      system: page.system,
      prompt: page.prompt,
      read: (answer) => {
        const text = answer.split('{{NAME}}').join(page.firstName);
        const { valid, wordCount, issues } = page.check(text);
        if (!fitsThePage(text, wordCount)) throw new Error(`the answer was ${wordCount} words, which does not fit the page`);
        if (!valid) console.warn(`[AI] ${page.name}: wording to check. ${issues.join('; ')}`);
        return { text, wordCount, source: 'api', valid };
      },
    });
  } catch (error) {
    await reportStandardWording(page.name, error);
    const text = page.standard();
    const { valid, wordCount } = page.check(text);
    return { text, wordCount, source: 'fallback', valid };
  }
}
