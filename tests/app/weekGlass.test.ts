import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { DAYS, ROD, ROD_CENTER, spokenWeek, THIRDS, weekOf } from '../../mobile/src/lib/weekGlass';

const read = (p: string) => readFileSync(`mobile/src/${p}`, 'utf8');
type Done = [boolean, boolean, boolean];
const day = (...done: Done) => ({ done });

test('each rod fills by a third for every check-in of its day', () => {
  const entries = { '2026-12-30': day(true, true, true), '2026-12-31': day(false, true, false), '2027-01-01': day(true, true, false) };
  assert.deepEqual(weekOf('2026-12-30', entries, '2027-01-01'), { fills: [3, 1, 2, 0, 0, 0, 0], today: 2 }, 'across a new year');
});

test('nothing is lit before the week starts, and the whole week shows once it is over', () => {
  assert.deepEqual(weekOf(null, { '2026-12-28': day(true, true, true) }, '2026-12-28'), { fills: [0, 0, 0, 0, 0, 0, 0], today: null });
  const over = weekOf('2026-12-01', { '2026-12-07': day(true, true, true) }, '2026-12-20');
  assert.deepEqual(over, { fills: [0, 0, 0, 0, 0, 0, 3], today: null });
});

test('the days keep their places when the clocks change', () => {
  assert.equal(weekOf('2026-10-30', {}, '2026-11-02').today, 3);
  assert.equal(weekOf('2027-03-12', { '2027-03-15': day(true, false, false) }, '2027-03-15').fills[3], 1);
});

test('VoiceOver hears the days so far, and nothing about the ones to come', () => {
  assert.equal(spokenWeek({ fills: [3, 1, 0, 0, 0, 0, 0], today: 1 }), 'Your week. Day 1: complete. Day 2, today: 1 of 3 check-ins.');
  assert.equal(spokenWeek({ fills: [0, 0, 0, 0, 0, 0, 0], today: null }), 'Seven days. Not started yet.');
});

test('every rod has its pictures, evenly spaced, and none is heavy', () => {
  assert.ok(statSync('mobile/assets/images/week/dark.webp').size < 260_000);
  for (let d = 1; d <= DAYS; d++) for (const t of THIRDS) assert.ok(statSync(`mobile/assets/images/week/rod${d}-${t}.webp`).size < 60_000, `rod${d}-${t}`);
  assert.equal(ROD_CENTER.length, DAYS);
  assert.ok(ROD_CENTER.every((x) => x > ROD.width / 4 && x < 390 - ROD.width / 4));
});

test('the rods replace the numbered circles, and marking a check-in shows the light', () => {
  const week = read('components/practice/SevenDay.tsx');
  assert.doesNotMatch(week, /DayStrip/);
  assert.match(week, /if \(done\) return;[\s\S]{0,140}Keyboard\.dismiss\(\);\s*onLight\(\);/);
  assert.match(read('components/practice/WeekRods.tsx'), /if \(reduce\) light\.value = on \? 1 : 0;/);
});
