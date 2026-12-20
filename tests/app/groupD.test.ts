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

test('the reveal assembles the seal: each lens fills in as its card lands, or all at once with Reduce Motion', () => {
  const r = read('mobile/src/components/RevealView.tsx');
  assert.match(r, /lenses=\{\{ vehicle: lit\('vehicle'\), road: lit\('road'\), stoplight: lit\('stoplight'\) \}\}/);
  assert.match(r, /lensTap\(s\.lens\); setLanded\(i \+ 1\)/);
  assert.match(r, /useState\(reduce \? stages\.length : 0\)/);
});

test('the birth time matches the date field and starts empty, with a way out for an unknown time', () => {
  const o = read('mobile/src/app/onboarding.tsx');
  assert.match(o, /<BirthTimeField value=\{timeChosen \? birthTime : null\}/);
  assert.doesNotMatch(o, /<DateTimePicker/, 'no stock gray pills left in onboarding');
  assert.match(o, /Please choose your birth time, or switch on/);
  assert.match(read('mobile/src/components/BirthDateField.tsx'), /export function BirthTimeField/);
});

test('onboarding dims its stars behind text, and the privacy link is a quiet link, not gold', () => {
  for (const f of ['mobile/src/app/welcome.tsx', 'mobile/src/app/onboarding.tsx']) {
    const s = read(f);
    assert.doesNotMatch(s, /<Screen>/, `${f} uses quiet art`);
    assert.match(s, /link: \{[^}]*color: colors\.parchmentMuted/, f);
  }
  assert.match(read('mobile/src/components/Screen.tsx'), /quietArt \? 0\.3 : 1/);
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
