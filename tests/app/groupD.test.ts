import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url).pathname, 'utf8');

test('the Vehicle reading shows the bodygraph full width, and a tap opens it to pinch-zoom', () => {
  const s = read('mobile/src/components/readings/VehicleSnapshot.tsx');
  assert.match(s, /figure: \{ width: '100%', maxWidth: FIGURE_MAX \}/);
  assert.match(s, /<BodygraphZoom /);
  assert.match(s, /maximumZoomScale=\{4\}/);
  assert.match(s, /accessibilityLabel=\{`\$\{label\} Double tap to open it full screen and zoom in\.`\}/);
});

test('the slow-transit chart draws its cut ends instead of a legend of arrows', () => {
  const spine = read('mobile/src/components/TimeSpine.tsx');
  const timeline = read('mobile/src/app/(tabs)/timeline.tsx');
  assert.doesNotMatch(spine, /export function SpineKey|began earlier {3}›/);
  assert.match(spine, /\{bar\.cutLeft \? <CutFade side="left" \/> : null\}/);
  assert.doesNotMatch(spine, /<SignalMarker kind=\{s\.nature\}/, 'no square icon that reads as a collapse button');
  assert.match(spine, /star: \{[^}]*color: colors\.gold/);
  assert.doesNotMatch(timeline, /never quite exact/);
  assert.match(timeline, /a faded end means it began earlier or carries on later/);
});
