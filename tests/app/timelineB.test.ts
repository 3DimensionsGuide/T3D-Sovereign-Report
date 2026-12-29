import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const screen = read('mobile/src/app/(tabs)/timeline.tsx');

test('the day panel under the strip is only for a day other than today', () => {
  assert.match(read('mobile/src/components/SignalRibbon.tsx'), /\{selected === 0 \? null : \(\s*<DayDetail/);
});

test('the week heading says "This week" once, since the pinned bar names the month', () => {
  assert.match(screen, /style=\{styles\.monthName\}>This week<\/Text>/);
  assert.doesNotMatch(screen, /styles\.monthCount\}>This week/);
});

test('the year ahead short version is one sentence and the Pinnacle line gives one end date', () => {
  const y = read('src/lib/app/yearAhead.ts');
  assert.match(y, /house year \(\$\{houseName\.replace\(' & ', ' and '\)\.toLowerCase\(\)\}\), with \$\{lordName\} as Lord of the Year\$\{pace\}\./);
  assert.match(y, /p\.house === 8 \|\| p\.house === 11 \? 'An' : 'A'/);
  assert.doesNotMatch(y, /The topic that tends to come forward/);
  assert.match(screen, /Both run until \$\{until\}\./);
});

test('Lord of the Year is a heading inside the topic card, not a second big title', () => {
  assert.match(read('mobile/src/app/year.tsx'), /<Text style=\{styles\.innerTitle\}>Lord of the Year: \{y\.topic\.lord\}<\/Text>/);
});

test('gate rows name the gate in the title and the channel on the line under', () => {
  assert.match(screen, /export function gateTitle/);
  assert.match(screen, /`Completes your Channel\\u00A0\$\{ch\}`/);
  assert.match(screen, /`Part of your Channel\\u00A0\$\{ch\}`/);
  assert.match(screen, /<Text style=\{styles\.eventTitle\}>\{keepEnd\(title\)\}<\/Text>/);
});
