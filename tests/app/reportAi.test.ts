import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import type { ReportData } from '../../src/lib/report/tokens';
import { buildDataPrompt, generateSynthesis } from '../../src/lib/report/schema/synthesisEngine';
import { checkAi, fitsThePage } from '../../src/server/askClaude';
import { buildPrompt, generateStoplightSynthesis, readStoplightSynthesis } from '../../src/lib/report/schema/stoplightSynthesis';

const read = (p: string) => readFileSync(p, 'utf8');
const schema = 'src/lib/report/schema';

const reader = {
  firstName: 'Maya', lastName: 'Rivers', birthDate: '1992-04-16',
  hdType: 'Generator', hdStrategy: 'Wait to respond', hdAuthority: 'Sacral', hdProfile: '1/3',
  hdNotSelf: 'Frustration', hdDefinedCenters: ['sacral'],
  lifePath: 5, lifePathDisplay: '14/5', personalYear: 3, currentPinnacleIndex: 1,
  pinnacles: [{ number: 5, label: 'First Pinnacle', startAge: 0, endAge: 31 }, { number: 1, label: 'Second Pinnacle', startAge: 31, endAge: 40 }],
  sunSign: 'Aries', moonSign: 'Libra', risingSign: 'Cancer',
  tropicalSun: '26° 52′ Aries', tropicalMoon: '3° 10′ Libra', tropicalAsc: '18° 44′ Cancer',
  siderealSun: '3° 07′ Aries', siderealMoon: '9° 25′ Virgo', siderealAsc: '24° 59′ Gemini', ayanamsha: 'Lahiri',
} as unknown as ReportData & { siderealMoon: string };

const words = (n: number) => Array.from({ length: n }, () => 'notice').join(' ');
const answer = (over: object = {}) => JSON.stringify({
  thesis: '{{NAME}} reads two skies as one person.', body: words(185),
  harmony: { name: 'Steady fire', description: words(30) }, tension: { name: 'Fast and slow', description: words(30) },
  reminder: 'Use your Sacral Authority for the decision itself.', ...over,
});

const realFetch = globalThis.fetch;
const realKey = process.env.ANTHROPIC_API_KEY;
afterEach(() => {
  globalThis.fetch = realFetch;
  if (realKey === undefined) delete process.env.ANTHROPIC_API_KEY; else process.env.ANTHROPIC_API_KEY = realKey;
});

/** Stands in for the AI. Gives each reply in turn, then the last one again, and keeps what was sent. */
function pretendAi(...replies: (string | { status?: number; body: object })[]) {
  const sent: { headers: Record<string, string>; body: string }[] = [];
  process.env.ANTHROPIC_API_KEY = 'test-key';
  globalThis.fetch = (async (_url: unknown, init: { headers: Record<string, string>; body: string }) => {
    const reply = replies[Math.min(sent.length, replies.length - 1)];
    sent.push(init);
    if (typeof reply !== 'string') return new Response(JSON.stringify(reply.body), { status: reply.status ?? 200 });
    // The real one thinks first, in a block of its own.
    return new Response(JSON.stringify({ stop_reason: 'end_turn', content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: reply }] }));
  }) as unknown as typeof fetch;
  return sent;
}

test('every AI page goes through the one shared call', () => {
  const files = (readdirSync('src', { recursive: true }) as string[]).filter((f) => /\.tsx?$/.test(f));
  assert.deepEqual(files.filter((f) => read(`src/${f}`).includes('api.anthropic.com')), ['server/askClaude.ts']);
  const engines = readdirSync(schema).filter((f) => read(`${schema}/${f}`).includes('@/server/askClaude'));
  assert.equal(engines.length, 6);
  for (const f of engines) {
    const prompt = read(`${schema}/${f}`).match(/function build(?:Data)?Prompt[\s\S]*?\n\}\n/)?.[0] ?? '';
    assert.match(prompt, /\{\{NAME\}\}/, f);
    assert.doesNotMatch(prompt, /data\.(firstName|lastName|middleName|email|birth\w*)/, f);
  }
});

test('the request leaves the AI room to think before it writes', async () => {
  const sent = pretendAi(`{{NAME}} ${words(200)} practice`);
  await generateSynthesis(reader);
  const body = JSON.parse(sent[0].body);
  assert.ok(body.max_tokens >= 4000);
  // These are refused by the model in use.
  for (const field of ['temperature', 'top_p', 'top_k', 'thinking']) assert.ok(!(field in body), field);
});

test('a hiccup is tried once more, and a refused key is not', async () => {
  const good = `{{NAME}} ${words(200)} practice`;
  let sent = pretendAi({ status: 529, body: { error: { type: 'overloaded_error' } } }, good);
  assert.equal((await generateSynthesis(reader)).source, 'api');
  assert.equal(sent.length, 2);

  // What happened on Dec 29, 2026: the whole allowance went on thinking.
  sent = pretendAi({ body: { stop_reason: 'max_tokens', content: [{ type: 'thinking', thinking: '' }] } });
  assert.equal((await generateSynthesis(reader)).source, 'fallback');
  assert.equal(sent.length, 2);

  sent = pretendAi({ status: 401, body: { error: { message: 'invalid x-api-key' } } });
  assert.equal((await generateSynthesis(reader)).source, 'fallback');
  assert.equal(sent.length, 1);
});

test('a draft that is too long is sent back with the reason', async () => {
  const sent = pretendAi(`{{NAME}} ${words(300)}`, `{{NAME}} ${words(200)} practice`);
  assert.equal((await generateSynthesis(reader)).source, 'api');
  const [first, second] = sent.map((r) => JSON.parse(r.body).messages[0].content as string);
  assert.doesNotMatch(first, /earlier draft/);
  assert.match(second, /earlier draft could not be printed: the answer was 301 words/);
});

test('the warning about standard wording never carries the text of the page', () => {
  const code = read('src/server/askClaude.ts');
  assert.match(code, /error instanceof AiError \? error\.message : 'the answer did not fit the page'/);
});

test('the Base Report pages are written by the AI, with the name put in afterwards', async () => {
  let sent = pretendAi(`{{NAME}} ${words(200)} practice`);
  const signature = await generateSynthesis(reader);
  assert.equal(signature.source, 'api');
  assert.match(signature.text, /^Maya /);
  assert.equal(sent[0].headers['x-api-key'], 'test-key');

  sent = pretendAi(answer());
  const stoplight = await generateStoplightSynthesis(reader);
  assert.equal(stoplight.source, 'api');
  assert.match(stoplight.thesis, /^Maya /);
  assert.equal(sent[0].headers['x-api-key'], 'test-key');
});

test('no name, birth date or exact degree is sent', () => {
  for (const prompt of [buildDataPrompt(reader), buildPrompt(reader)]) {
    assert.doesNotMatch(prompt, /Maya|Rivers|1992|°/);
    assert.match(prompt, /Aries/);
  }
});

test('without the AI, the standard wording is used', async () => {
  delete process.env.ANTHROPIC_API_KEY;
  const signature = await generateSynthesis(reader);
  assert.equal(signature.source, 'fallback');
  assert.match(signature.text, /\. Wait to respond means/);
  assert.equal((await generateStoplightSynthesis(reader)).source, 'fallback');
});

test('an answer that is cut off, incomplete or too long for the page is not printed', async () => {
  assert.equal(readStoplightSynthesis(answer()).wordCount, 185);
  for (const bad of [answer().slice(0, -40), answer({ harmony: null }), answer({ body: words(60) }), answer({ body: words(260) }), answer({ reminder: words(40) })]) {
    assert.throws(() => readStoplightSynthesis(bad));
  }
  pretendAi(answer({ body: words(260) }));
  assert.equal((await generateStoplightSynthesis(reader)).source, 'fallback');
});

test('a passage too long for its page is not printed', () => {
  assert.equal(fitsThePage(words(260), 260), true);
  assert.equal(fitsThePage(words(280), 280), false);
  const three = [words(85), words(85), words(80)].join('\n\n');
  assert.equal(fitsThePage(three, 250), false);
  assert.equal(fitsThePage(words(60), 60), false);
});

test('no page tells the buyer that a better version exists', () => {
  const pages = (readdirSync('src/lib/report', { recursive: true }) as string[]).filter((f) => f.endsWith('Synthesis.tsx'));
  assert.ok(pages.length >= 5);
  for (const f of pages) assert.doesNotMatch(read(`src/lib/report/${f}`), /personalized version is generated/, f);
});

test('the health check says what is wrong with the AI key', async () => {
  const answer = async (status: number) => {
    process.env.ANTHROPIC_API_KEY = 'test-key';
    globalThis.fetch = (async (url: string) => {
      assert.match(url, /\/v1\/models\/claude-/);
      if (status === 0) throw new Error('offline');
      return new Response('{}', { status });
    }) as unknown as typeof fetch;
    return checkAi();
  };
  assert.equal(await answer(401), 'refused');
  assert.equal(await answer(404), 'no-model');
  assert.equal(await answer(529), 'unreachable');
  assert.equal(await answer(0), 'unreachable');
  assert.equal(await answer(200), 'ok');
  // A good answer is kept for ten minutes, and then it asks again.
  assert.equal(await answer(401), 'ok');
  assert.equal(await checkAi(Date.now() + 11 * 60_000), 'refused');
  delete process.env.ANTHROPIC_API_KEY;
  assert.equal(await checkAi(), 'missing');
});

test('the health page raises an alarm for a bad key, and never shows it', () => {
  const route = read('src/app/api/health/route.ts');
  assert.match(route, /const aiFine = ai === 'ok' \|\| ai === 'unreachable'/);
  assert.match(route, /signing === 'ok' && aiFine/);
  assert.doesNotMatch(route, /ANTHROPIC_API_KEY/);
});
