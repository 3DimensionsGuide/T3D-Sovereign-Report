/**
 * Report audit, group A (December 30, 2026): nothing in a paid report may be broken or untrue.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { classifyBirthTimeCertainty, runIntegrityCheck } from '../../src/lib/report/schema/dataIntegrity';
import { buildReportData } from '../../src/lib/report/schema/buildReportData';
import { calculateAstrology } from '../../src/server/engines/astrology';
import { calculateHumanDesign } from '../../src/server/engines/human_design';
import { calculateNumerology } from '../../src/server/engines/numerology';
import { coverNameSize, elementInsight, leadingElement, wholePhrases } from '../../src/lib/report/shared/fit';

const REPORT = 'src/lib/report';
const read = (p: string) => readFileSync(join(REPORT, p), 'utf8');
const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(n) ? [p] : [];
  });
/** The source without its comments, which may quote old wording. */
const code = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');

const place = { city: 'Portland, Oregon', country: 'United States', latitude: 45.5234, longitude: -122.6762, timezone: 'America/Los_Angeles' };
function maya(time: string, timeKnown?: boolean) {
  const birth = { birthDate: '1992-04-16', birthTime: time, latitude: place.latitude, longitude: place.longitude, timezone: place.timezone };
  return buildReportData({
    id: 1, email: 'maya@example.com', firstName: 'Maya', middleName: null, lastName: 'Rivers', createdAt: new Date(),
    birthData: { date: '1992-04-16', time, ...(timeKnown === undefined ? {} : { timeKnown }), place },
    results: {
      astrology: calculateAstrology(birth), humanDesign: calculateHumanDesign(birth),
      numerology: calculateNumerology({ firstName: 'Maya', lastName: 'Rivers', birthDate: '1992-04-16' }),
    },
  } as unknown as Parameters<typeof buildReportData>[0]);
}

test('the data note reads the birthplace the site saves, so it never reports it missing', () => {
  const q = runIntegrityCheck({ date: '1992-04-16', time: '11:33', timeKnown: true, place });
  assert.equal(q.timezoneId, 'America/Los_Angeles');
  assert.equal(q.birthLocationComplete, true);
  assert.deepEqual(q.warnings, []);
});

test('a real noon birth is exact; noon standing in for no time is not', () => {
  assert.equal(classifyBirthTimeCertainty({ time: '12:00', timeKnown: true }), 'exact');
  assert.equal(classifyBirthTimeCertainty({ time: '12:00', timeKnown: false }), 'unknown');
  assert.equal(classifyBirthTimeCertainty({ time: '12:00' }), 'unknown', 'older charts did not save the answer');
  assert.match(readFileSync('src/app/api/calculate-t3d/route.ts', 'utf8'), /timeKnown: !!body\.birthTime\?\.trim\(\)/);
});

test('with no birth time, no page is handed a Rising sign or houses', () => {
  const known = maya('11:33', true);
  assert.notEqual(known.risingSign, '—');
  const none = maya('12:00', false);
  assert.equal(none.risingSign, '—');
  assert.equal(none.siderealAsc, '—');
  assert.equal(none.tropicalAscLongitude, null);
});

test('a decision runs Stoplight, Road, then the Vehicle decides, on every page that walks through one', () => {
  const inOrder = (src: string, ...marks: string[]) => {
    const at = marks.map((m) => src.indexOf(m));
    at.forEach((a, i) => assert.ok(a >= 0 && (i === 0 || a > at[i - 1]!), `${marks[i]} is out of order`));
  };
  inOrder(read('section2/Page7DecisionProtocol.tsx'), 'Read The Current Signal', 'Run The Pattern Check', 'Let Your Authority Decide');
  inOrder(read('section6/Page35Decisions.tsx'), "'Stoplight — Astrology'", "'Road — Numerology'", "'Vehicle — Human Design'");
  inOrder(read('section7/Page40NavigationCard.tsx'), "label: 'STOPLIGHT'", "label: 'ROAD'", "label: 'VEHICLE DECIDES'");
  inOrder(read('advanced/synthesis/Page03Hierarchy.tsx'), 'Notice', 'Place It On The Road', 'Decide Through');
  for (const f of files(REPORT)) {
    assert.doesNotMatch(code(readFileSync(f, 'utf8')), /Vehicle first[,. ](?!and the others)|Run Vehicle →|Authority first|Use first — always|No dimension outranks/, f);
  }
  assert.match(read('schema/synthesisEngine.ts'), /DECISION ORDER: .*Stoplight .*Road .*Vehicle/);
});

test('the third Challenge is the lifelong one in both books', () => {
  assert.match(read('section4/Pages23to25.tsx'), /'Third Challenge · Lifelong', 'Fourth Challenge'\]/);
  assert.match(read('advanced/road/Page07Challenges.tsx'), /'Third Challenge · Lifelong', 'Fourth Challenge'\]/);
});

test('no typed mark that the report fonts lack, and no stray backslash in page text', () => {
  for (const f of files(REPORT).filter((p) => p.endsWith('.tsx'))) {
    const src = code(readFileSync(f, 'utf8'));
    assert.doesNotMatch(src, /[✓✗●○⚠]/, f);
    for (const m of src.matchAll(/>([^<>{}=]*)</g)) assert.ok(!m[1]!.includes("\\'"), `${f}: ${m[1]!.trim().slice(0, 60)}`);
  }
});

test('Variables describe how a person takes in life, never what or when to eat', () => {
  assert.doesNotMatch(read('tokens.ts'), /meals|hangry|genuinely hungry|starving/i);
});

test('the recalibration page names the reader’s own Type feeling, and a Reflector is not given defined Centers', () => {
  const p = read('section6/Pages36to39.tsx');
  for (const s of ["state: 'BITTER'", "state: 'ANGRY'", "state: 'LET DOWN'", 'frustrated or angry']) assert.ok(p.includes(s), s);
  assert.match(read('section3/Page14DefinedStrengths.tsx'), /all nine of your Centers are open/);
});

test('nothing claims "not pulled from a template", or points to chart tables that do not exist', () => {
  for (const f of files(REPORT)) {
    assert.doesNotMatch(code(readFileSync(f, 'utf8')), /not\s+pulled from a template|profection tables|sub-period calendar|reference layer of this report/, f);
  }
  assert.doesNotMatch(readFileSync('src/app/checkout/page.tsx', 'utf8'), /'38 PAGES/);
});

test('a long name stays on the cover, and the card stops at a whole phrase', () => {
  assert.equal(coverNameSize('Maya'), 56);
  assert.ok(coverNameSize('Maximiliana-Alexandrina') <= 34);
  assert.equal(wholePhrases('Restlessness, inconsistency, commitment avoidance, using change to escape', 55), 'Restlessness, inconsistency, commitment avoidance');
});

test('a tie between elements is not called dominant', () => {
  assert.equal(leadingElement({ Fire: 1, Earth: 0, Air: 1, Water: 1 }), null);
  assert.equal(leadingElement({ Fire: 2, Earth: 1, Air: 0, Water: 0 }), 'Fire');
  assert.match(elementInsight(null, null), /No single element leads/);
});
