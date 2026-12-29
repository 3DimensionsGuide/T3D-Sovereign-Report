import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { roadMiddle, roadY, roadHalfWidth } from '../../mobile/src/lib/roadHero';
import { roadSpot } from '../../src/components/home/StoryGlass';

const src = readFileSync('src/components/home/TriadStory.tsx', 'utf8');
const glass = readFileSync('src/components/home/StoryGlass.tsx', 'utf8');

test('all three lenses have their own scroll drawing', () => {
  assert.match(glass, /function Bodygraph\(/);
  assert.match(glass, /function RoadDrawing\(/);
  assert.match(glass, /function SignalDrawing\(/);
  assert.match(src, /build=\{vehicleBuild\}/);
  assert.match(src, /build=\{roadBuild\}/);
  assert.match(src, /build=\{signalBuild\}/);
});

test('each drawing is driven by its own slice of the scroll', () => {
  assert.match(src, /roadBuild = clamp01\(\(progress - 0\.34\) \/ 0\.26\)/);
  assert.match(src, /signalBuild = clamp01\(\(progress - 0\.67\) \/ 0\.26\)/);
});

test('reduced motion shows every drawing fully built', () => {
  assert.match(src, /<Bodygraph build=\{1\} \/> : i === 1 \? <RoadDrawing build=\{1\} \/> : <SignalDrawing build=\{1\} \/>/);
});

test('every drawing describes itself to screen readers', () => {
  for (const name of ['nine energy centers', 'winding road', 'zodiac wheel']) assert.match(glass, new RegExp(` label="[^"]*${name}`));
});

test('the signal light uses the app\'s three words in order: Pause, Slow, Go', () => {
  assert.match(glass, /label: 'Pause'[\s\S]*label: 'Slow'[\s\S]*label: 'Go'/);
});

test('no layout properties are animated in the scroll story', () => {
  for (const f of [src, glass]) assert.doesNotMatch(f, /transition:[^;'`]*\b(width|height|margin|padding|top|left)\b/);
});

test('phones get the pinned scroll story too, stacked and sized to the screen', () => {
  assert.match(src, /const static_ = reduced;/);
  assert.match(src, /isMobile \? '230svh'/);
  assert.match(src, /gridTemplateColumns: isMobile \? '1fr' : '1fr 1fr'/);
});

test('the trail of light lies on the road in the picture, exactly as in the app', () => {
  // The site's picture is the app's, cut 80 points from the top.
  for (const day of [0, 6, 19, 43, 95, 300]) {
    const p = roadSpot(day);
    assert.ok(Math.abs(p.x - roadMiddle(day)) < 0.02 && Math.abs(p.y + 80 - roadY(day)) < 0.02 && Math.abs(p.half - roadHalfWidth(day)) < 0.02, `day ${day}`);
  }
});
