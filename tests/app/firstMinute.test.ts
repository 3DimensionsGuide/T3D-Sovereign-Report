/**
 * The first minute (Dec 27, 2026): no birth date is saved that the person did not pick, and Today never meets a new
 * person with a stack of cards.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { todayCards } from '../../mobile/src/lib/todayCards';

const read = (p: string) => readFileSync(p, 'utf8');

test('on the first day there is one card: the first-week plan', () => {
  for (const startedOn of [null, '2026-12-27']) {
    assert.deepEqual(todayCards({ startedOn, today: '2026-12-27', journeyOpen: true }), { reminder: false, plan: 'journey', checkIn: false });
  }
});

test('from the second day the reminder question and the check-in may show', () => {
  assert.deepEqual(todayCards({ startedOn: '2026-12-27', today: '2026-12-28', journeyOpen: true }), { reminder: true, plan: 'journey', checkIn: true });
});

test('Meet your Triad follows the first-week plan and never sits beside it', () => {
  assert.equal(todayCards({ startedOn: '2026-12-20', today: '2026-12-28', journeyOpen: false }).plan, 'triad');
  const today = read('mobile/src/app/(tabs)/today.tsx');
  assert.match(today, /isToday && cards\.plan === 'journey' \? <JourneyCard \/>/);
  assert.match(today, /cards\.reminder \? <ReminderPrompt \/>/);
  assert.match(today, /isToday && cards\.checkIn \? \(\s*<DayCheckIn/);
});

test('opening and closing the wheels without turning them chooses nothing', () => {
  const field = read('mobile/src/components/BirthDateField.tsx');
  assert.doesNotMatch(field, /onChange\(WHEEL_START\)/);
  assert.match(field, /value \? 'Done' : 'Close'/);
  assert.match(field, /Turn the wheels to choose\./);
});
