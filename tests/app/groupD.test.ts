import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url).pathname, 'utf8');

test('the Vehicle reading links to the one bodygraph in My Chart, where the full map can be pinched', () => {
  const s = read('mobile/src/components/readings/VehicleReading.tsx');
  assert.match(s, /<RoomLink label="See your bodygraph, with every gate" to="\/chart" params=\{\{ view: 'bodygraph' \}\} \/>/);
  assert.doesNotMatch(s, /VehicleSnapshot/);
  assert.match(read('mobile/src/components/ChartPanels.tsx'), /<BodygraphZoom/);
  assert.match(read('mobile/src/components/BodygraphZoom.tsx'), /maximumZoomScale=\{4\}/);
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

test('the tab icons: My Chart is the Triad triangle, Practice is a check-in, neither a caution sign nor a stoplight', () => {
  const icons = read('mobile/src/components/TabIcons.tsx');
  const chart = icons.slice(icons.indexOf("name === 'chart'"));
  assert.match(chart, /<Polygon points="12,3\.5 20\.5,19 3\.5,19"/);
  assert.doesNotMatch(chart, /<Line /, 'no bar down the middle');
  const practice = icons.slice(icons.indexOf("name === 'practice'"), icons.indexOf("name === 'chart'"));
  assert.match(practice, /<Path d="M8 12\.4 L10\.9 15\.2 L16\.2 9"/);
  assert.equal((practice.match(/<Circle /g) ?? []).length, 0, 'no traffic-light lamps');
});

test('the portrait sparks are lens-coloured, not near-white', () => {
  const c = read('mobile/src/components/TriadCircuit.tsx');
  assert.doesNotMatch(c, /FFF6D6/);
  assert.match(c, /const SPARK_LIFT = 0\.25;/);
  assert.match(c, /sparkGradient=\{`url\(#s\$\{gradients\[i\]\.id\}\)`\}/);
});
