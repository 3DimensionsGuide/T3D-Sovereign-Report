import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p: string) => readFileSync(p, 'utf8');

test('opened screens slide in from the right and can be swiped back, with a fade for Reduce Motion', () => {
  const layout = read('mobile/src/app/_layout.tsx');
  assert.match(layout, /reduceMotion \? 'fade' : 'slide_from_right'/);
  assert.match(layout, /fullScreenGestureEnabled: true/);
  assert.match(layout, /<Stack\.Screen name="\(tabs\)" options=\{\{ animation: 'fade', gestureEnabled: false \}\} \/>/);
});

test('the tab navigator does not animate its own screens (its fade left some tabs black)', () => {
  assert.doesNotMatch(read('mobile/src/app/(tabs)/_layout.tsx'), /animation:/);
});

test('waiting states use the T3D triad loader instead of the stock spinner (only the in-button spinner stays)', () => {
  const { execSync } = require('node:child_process') as typeof import('node:child_process');
  const hits = execSync("grep -rl '<ActivityIndicator' mobile/src || true").toString().trim().split('\n').filter(Boolean);
  assert.deepEqual(hits, ['mobile/src/components/GoldButton.tsx']);
  const loader = read('mobile/src/components/TriadLoader.tsx');
  assert.match(loader, /accessibilityRole="progressbar"/);
  assert.match(loader, /useReduceMotion/);
});

test('each tab is its own room, with its own light', () => {
  const rooms: [string, string][] = [
    ['today', 'sky'], ['timeline', 'road'], ['practice', 'ritual'], ['chart', 'observatory'],
  ];
  for (const [file, room] of rooms) {
    assert.match(read(`mobile/src/app/(tabs)/${file}.tsx`), new RegExp(`<Screen room="${room}"`), `${file} is the ${room} room`);
  }
  assert.match(read('mobile/src/app/(tabs)/readings.tsx'), /<Screen room=\{READING_ROOM\[lens\]\}/);
  assert.match(read('mobile/src/components/RoomArt.tsx'), /accessibilityElementsHidden/);
});

test('the guidance voice is loaded and used under page titles; changing digits use equal-width numbers', () => {
  // The guidance voice is Playfair's own italic, so the app loads two typefaces, not three.
  assert.match(read('mobile/src/app/_layout.tsx'), /PlayfairDisplay_400Regular_Italic,/);
  assert.doesNotMatch(read('mobile/src/app/_layout.tsx'), /Cormorant/);
  assert.match(read('mobile/src/components/RoadHero.tsx'), /style=\{guidance\}/, 'the Timeline line sits over the road');
  assert.match(read('mobile/src/components/ReadingOpener.tsx'), /line: \{ \.\.\.guidance/, 'the Readings line sits under the glass');
  for (const f of ['(tabs)/practice', 'glossary', 'year', 'method', 'meet-triad']) {
    assert.match(read(`mobile/src/app/${f}.tsx`), /style=\{guidance\}/, `${f} uses the guidance voice`);
  }
  assert.match(read('mobile/src/components/SignalRibbon.tsx'), /\.\.\.tabular/);
});

test('the welcome note shows once on Today, uses the person\'s own Type, and can be shown again from About', () => {
  const card = read('mobile/src/components/FirstRunCard.tsx');
  assert.match(card, /label="Got it"/);
  assert.match(card, /firstRunLine\(chart\)/);
  assert.match(read('mobile/src/store/useCoachStore.ts'), /t3d-coach-v1/);
  assert.doesNotMatch(read('mobile/src/app/(tabs)/_layout.tsx'), /CoachTour/);
  const today = read('mobile/src/app/(tabs)/today.tsx');
  assert.match(today, /<FirstRunCard \/>/);
  assert.match(today, /coachSeen \? <ReminderPrompt \/>/);
  assert.match(read('mobile/src/app/your-data.tsx'), /Show the welcome note again/);
});
