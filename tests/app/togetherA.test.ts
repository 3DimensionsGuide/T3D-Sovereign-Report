/**
 * Together, group A: "you" takes "are" and "tend" and stays lower case mid-sentence, the other
 * person's Strategy line is written about them under their own name, and name fields skip spell-check.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildDecideTogether, practiceFor, type TogetherPersonInput } from '../../src/lib/app/decideTogether';
import { buildHouseOverlays } from '../../src/lib/app/relationshipExtras';
import type { ChartData } from '../../src/server/engines/types';

const person = (label: string, type: string): TogetherPersonInput => ({
  label, type, authority: 'Sacral', certainty: 'sure', possibilities: [],
});

test('the Road line says "you are" and "Nikea is"', () => {
  const d = buildDecideTogether(person('You', 'Manifesting Generator'), person('Nikea', 'Generator'), {
    youLabel: 'you', youNumber: '33/6', partnerLabel: 'Nikea', partnerNumber: '11/2',
  });
  assert.match(JSON.stringify(d), /Today you are in a Personal Day 33\/6 and Nikea is in a Personal Day 11\/2\./);
  assert.doesNotMatch(JSON.stringify(d), /you is/);
});

test('your Strategy line speaks to you and theirs is written about them', () => {
  const d = buildDecideTogether(person('You', 'Manifesting Generator'), person('Nikea', 'Generator'), null);
  const mine = d.approach!.find((a) => a.forLabel === 'You')!;
  const theirs = d.approach!.find((a) => a.forLabel === 'Nikea')!;
  assert.equal(mine.theirPart, 'Before committing, wait for something to respond to. Then move, and skip the steps your gut says are unnecessary.');
  assert.equal(theirs.theirPart, 'Waits for life to offer something to respond to, like a question or an opportunity, then checks with the gut before answering.');
  for (const t of ['Manifesting Generator', 'Generator', 'Projector', 'Manifestor', 'Reflector']) {
    const line = practiceFor(t, false);
    assert.ok(line.length > 0, t);
    assert.doesNotMatch(line, /\byou(r)?\b|—/i, t);
    assert.doesNotMatch(practiceFor(t, true), /—/, t);
  }
  assert.doesNotMatch(practiceFor('Generator', false) + practiceFor('Generator', true), /invitation/);
});

function chart(lons: Partial<Record<string, number>>, asc: number): ChartData {
  const body = (name: string) => ({ longitude: lons[name] ?? 0 });
  return {
    sun: body('sun'), moon: body('moon'), venus: body('venus'), mars: body('mars'),
    jupiter: body('jupiter'), saturn: body('saturn'),
    houses: { cusps: [], ascendant: asc, mc: 0, system: 'Whole Sign' },
  } as unknown as ChartData;
}

test('house overlays use "You tend" and a lower-case "you" mid-sentence', () => {
  const r = buildHouseOverlays(chart({ sun: 10 }, 100), chart({ sun: 200 }, 280), { you: 'You', them: 'Nikea' }, { you: true, them: true });
  const all = r.groups.flatMap((g) => g.items.map((i) => i.text)).join(' ');
  assert.doesNotMatch(all, /You tends/);
  assert.doesNotMatch(all, /[^.] You\b/);
  assert.match(all, /You tend to light up this area for Nikea/);
  assert.match(all, /Nikea tends to feel emotionally at home in this area around you,/);
  assert.match(all, /warmer and easier for Nikea with you\./);
  assert.match(all, /Nikea tends to stir this area up for you,/);
});

test('the practice heading names the person and name fields skip spell-check', () => {
  const together = readFileSync('mobile/src/components/practice/Together.tsx', 'utf8');
  assert.doesNotMatch(together, /'Their part'/);
  assert.match(together, /`\$\{a\.forLabel\}'s part`/);
  assert.match(together, /label="Name or nickname"[^>]*autoCorrect=\{false\} spellCheck=\{false\}/);
  const onboarding = readFileSync('mobile/src/components/intro/IntroFlow.tsx', 'utf8');
  assert.equal(onboarding.match(/textContentType="(givenName|middleName|familyName)" autoCorrect=\{false\} spellCheck=\{false\}/g)?.length, 3);
});

test('the Today card fetches a fresh copy so the Moon line can show', () => {
  assert.match(readFileSync('mobile/src/lib/useTriadToday.ts', 'utf8'), /triad-share\|v2\|/);
});
