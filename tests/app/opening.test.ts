/** The opening: it starts on the phone's own loading picture, plays once, never holds anyone up, and lands exactly. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import {
  catching, DIAL_MS, dialLogo, LAMP_MS, LIGHTS_MS, LOGO_PICTURE, LOGO_RATIO, LOGO_WIDTH, lightSpot, nearing, SWEEP, sweep, WAIT_MS,
} from '../../mobile/src/lib/opening';
import { finishOpening, onOpening, openingDial, openingDone, openingLamp, tellDial, tellLamp } from '../../mobile/src/lib/openingStage';

const read = (p: string) => readFileSync(`mobile/src/${p}`, 'utf8');
const opening = read('components/Opening.tsx');
const layout = read('app/_layout.tsx');
const size = (p: string) => { const b = readFileSync(`mobile/assets/images/opening/${p}`); return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) }; };

test('it starts on the same picture, at the same size, as the loading screen', () => {
  const config = JSON.parse(readFileSync('mobile/app.json', 'utf8')).expo;
  const splash = config.plugins.find((p: unknown) => Array.isArray(p) && p[0] === 'expo-splash-screen')[1];
  assert.equal(splash.imageWidth, LOGO_WIDTH);
  assert.equal(splash.backgroundColor.toUpperCase(), '#0B0B0C');
  assert.match(read('theme/tokens.ts'), /obsidian: '#0B0B0C'/i);
  const png = readFileSync('mobile/assets/images/splash-icon.png');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1024, 1024]);
  // The loading picture stays until the gold and all three lights are ready under it.
  assert.match(opening, /pictures >= PICTURES && sheet !== null/);
  assert.match(layout, /<Opening onReady=\{lift\} \/>/);
});

test('the loading picture always lifts, even if the opening never gets going', () => {
  assert.match(layout, /setTimeout\(lift, 1200\)/);
  assert.match(opening, /setTimeout\(\(\) => setLate\(true\), PATIENCE_MS\)/);
});

test('red, amber and green come on in turn, and all are lit when the next screen is chosen', () => {
  const end = LIGHTS_MS / 1000;
  for (const i of [0, 1, 2]) {
    assert.equal(catching(i, 0).on, 0);
    assert.equal(catching(i, end).on, 1);
  }
  assert.ok(catching(0, 0.35).on === 1 && catching(1, 0.35).on === 0);
  assert.ok(catching(1, 0.56).on === 1 && catching(2, 0.56).on === 0);
});

test('the light crosses the gold once, from dark to dark, with no jump between pictures', () => {
  assert.equal(sweep(0).light, 0);
  assert.equal(sweep(LIGHTS_MS / 1000 + 0.02).light < 0.05, true);
  for (let t = 0; t < 1.2; t += 0.01) {
    const s = sweep(t);
    assert.ok(s.index >= 0 && s.index + 1 < SWEEP.frames && s.blend >= 0 && s.blend <= 1 && s.light >= 0 && s.light <= 1);
  }
  const sheet = size('sweep.webp');
  assert.equal(sheet.w % SWEEP.columns + sheet.h % SWEEP.rows, 0);
  assert.ok(Math.abs(sheet.w / SWEEP.columns / (sheet.h / SWEEP.rows) - LOGO_RATIO) < 0.01);
  const logo = size('logo.webp');
  assert.ok(Math.abs(logo.w / logo.h - LOGO_RATIO) < 0.01);
  assert.ok(sheet.w * sheet.h * 4 < 13_000_000, 'small once unpacked');
  assert.ok(statSync('mobile/assets/images/opening/sweep.webp').size < 400_000);
});

test('the three lights stand in the letters, one above the other', () => {
  const [red, amber, green] = [0, 1, 2].map((i) => lightSpot(i, LOGO_WIDTH));
  assert.ok(red!.y < amber!.y && amber!.y < green!.y && red!.x === amber!.x && amber!.x === green!.x);
  assert.ok(green!.y - amber!.y > amber!.radius * 2);
  assert.ok(Math.abs(red!.x) < LOGO_WIDTH / 2 && Math.abs(LOGO_PICTURE.width / LOGO_PICTURE.height - LOGO_RATIO) < 1e-9);
});

test('today\'s light is the lamp before the small light under it goes, and Today is whole at the end', () => {
  assert.equal(nearing(0.54).lamp, 1);
  assert.ok(nearing(0.52).own === 1);
  const end = nearing(1);
  assert.deepEqual([end.near, end.lamp, end.room, end.own, end.others, end.logo], [1, 1, 1, 0, 0, 0]);
});

test('it takes about two seconds, and waits at most one more for the signal', () => {
  assert.ok(LIGHTS_MS + LAMP_MS + 180 < 2200);
  assert.ok(LIGHTS_MS + DIAL_MS < 1800);
  assert.ok(WAIT_MS <= 1000);
  assert.match(opening, /onPress=\{\(\) => leave\(180\)\}/, 'a touch ends it at once');
});

test('it hears from the screen under it, once, and then never again', () => {
  let heard = 0;
  const stop = onOpening(() => { heard += 1; });
  tellLamp('go');
  tellLamp('go');
  assert.equal(openingLamp(), 'go');
  assert.equal(heard, 1);
  tellDial({ centerY: 230, size: 333 });
  assert.deepEqual(openingDial(), { centerY: 230, size: 333 });
  finishOpening();
  assert.equal(openingDone(), true);
  assert.equal(heard, 3);
  tellLamp('pause');
  assert.equal(openingLamp(), 'go');
  assert.equal(heard, 3);
  stop();
  assert.match(read('components/LampArt.tsx'), /if \(state\) tellLamp\(state\);/);
  assert.match(read('components/intro/IntroFlow.tsx'), /if \(welcome && scene === 'date'\) tellDial/);
});

test('for someone new the logo lands on the dial\'s own logo, which waits for it', () => {
  assert.equal(dialLogo(300), 175);
  const dial = read('components/intro/IntroDial.tsx');
  assert.match(dial, /opened \? null : styles\.waiting/);
  assert.match(dial, /alreadyLit=\{met\}/);
});

test('Reduce Motion shows the lit logo and fades, and a screen reader is never kept waiting', () => {
  assert.match(opening, /if \(isReduceMotion\(\)\) \{[\s\S]{0,140}leave\(300\)/);
  assert.match(opening, /accessibilityElementsHidden importantForAccessibility="no-hide-descendants"/);
  assert.match(opening, /<Pressable accessible=\{false\}/);
  assert.doesNotMatch(opening, /useAnimatedSensor|useFrameCallback|runOnJS|exiting=|\.factory\(\)/);
});
