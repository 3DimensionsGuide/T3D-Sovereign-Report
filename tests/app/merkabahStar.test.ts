import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { COSMIC_ANGLE, earthlyShare, EARTHLY_ANGLE, faceAngle, faceIndex, facingOf, isTurning, restIndex, STAR, starFrame } from '../../mobile/src/lib/star';

const read = (p: string) => readFileSync(p, 'utf8');
const SHEET = 'mobile/assets/images/star/star.webp';

test('forty pictures cover a third of a turn, and the star repeats after that', () => {
  assert.equal(STAR.frames * STAR.step, 120);
  assert.equal(STAR.columns * STAR.rows, STAR.frames);
  assert.equal(starFrame(STAR.first).index, 0);
  for (let i = 0; i < STAR.frames; i++) {
    const at = STAR.first + i * STAR.step;
    assert.deepEqual(starFrame(at), { index: i, next: (i + 1) % STAR.frames, blend: 0 });
    assert.equal(starFrame(at + 120).index, i);
    assert.equal(starFrame(at - 360).index, i);
  }
  assert.equal(starFrame(31.5).blend, 0.5);
  assert.equal(starFrame(149.9).next, 0);
});

test('the two vehicles take turns facing the reader, and light only while they do', () => {
  assert.equal(facingOf(faceIndex(EARTHLY_ANGLE)), 'earthly');
  assert.equal(facingOf(faceIndex(COSMIC_ANGLE)), 'cosmic');
  assert.equal(facingOf(faceIndex(EARTHLY_ANGLE - 60)), 'cosmic');
  assert.equal(facingOf(faceIndex(EARTHLY_ANGLE - 120)), 'earthly');
  for (let i = -5; i <= 5; i++) {
    const share = earthlyShare(faceAngle(i));
    assert.ok(Math.abs(share - (facingOf(i) === 'earthly' ? 1 : 0)) < 1e-9);
  }
  assert.ok(Math.abs(earthlyShare(60) - 0.5) < 1e-9);
});

test('letting go always settles with one vehicle in front', () => {
  assert.equal(restIndex(35, 0), 0);
  assert.equal(restIndex(65, 0), 1);
  assert.equal(restIndex(40, 200), 1);
  assert.equal(restIndex(80, -200), 0);
  // A hard flick goes one further at most, so it never spins away.
  assert.equal(restIndex(30, 99999), 1);
  assert.match(read('mobile/src/components/MerkabahStar.tsx'), /Date\.now\(\) - movedAt\.current > 80 \? 0/);
});

test('only a sideways slide turns the star; up and down still scrolls the page', () => {
  assert.equal(isTurning(12, 2), true);
  assert.equal(isTurning(-12, 4), true);
  assert.equal(isTurning(3, 0), false);
  assert.equal(isTurning(8, 20), false);
  const star = read('mobile/src/components/MerkabahStar.tsx');
  assert.match(star, /onStartShouldSetPanResponder: \(\) => false/);
  assert.match(star, /onMoveShouldSetPanResponderCapture: \(_e, g\) => isTurning\(g\.dx, g\.dy\)/);
});

test('it turns by itself once, on screen, and never with Reduce Motion', () => {
  const star = read('mobile/src/components/MerkabahStar.tsx');
  assert.match(star, /if \(arrived\) return;\s*if \(reduce\) \{\s*angle\.value = EARTHLY_ANGLE;\s*return;/);
  assert.match(star, /reduceRef\.current \? goal : withSpring/);
  assert.match(star, /accessibilityRole="adjustable"/);
  // Kept out since one of them closed the app on a phone.
  assert.doesNotMatch(star, /useFrameCallback|runOnJS|useAnimatedSensor|exiting=|transformOrigin/);
  // The page is built ahead of time, so the pictures wait until it is opened.
  assert.match(read('mobile/src/components/DualVehicleCard.tsx'), /\{seen \? <MerkabahStar/);
});

test('the words on both columns stay above 7:1, lit or not', () => {
  const card = read('mobile/src/components/DualVehicleCard.tsx');
  const hex = (name: string) => card.match(new RegExp(`const ${name} = '#([0-9A-F]{6})'`))![1]!;
  const rgb = (h: string) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  const lum = (c: number[]) => c.map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i]!, 0);
  const alpha = Number(card.match(/covers: \{[^}]*rgba\(245,245,243,([\d.]+)\)/)![1]);
  for (const name of ['COLUMN', 'COLUMN_LIT']) {
    const back = rgb(hex(name));
    const text = [245, 245, 243].map((v, i) => v * alpha + back[i]! * (1 - alpha));
    const ratio = (lum(text) + 0.05) / (lum(back) + 0.05);
    assert.ok(ratio >= 7, `${name}: ${ratio.toFixed(2)}`);
  }
});

test('the sheet has the size the app cuts it by, and stays small', () => {
  assert.ok(existsSync(SHEET));
  const b = readFileSync(SHEET);
  assert.equal(b.toString('ascii', 12, 16), 'VP8X');
  const w = 1 + b.readUIntLE(24, 3);
  const h = 1 + b.readUIntLE(27, 3);
  assert.equal(w % STAR.columns, 0);
  assert.equal(h % STAR.rows, 0);
  const shape = (w / STAR.columns) / (h / STAR.rows);
  assert.ok(Math.abs(shape - STAR.width / STAR.height) < 0.002);
  assert.ok(statSync(SHEET).size < 1_500_000);
});

test('a button with two lines keeps room above and below', () => {
  assert.match(read('mobile/src/components/GoldButton.tsx'), /paddingVertical: 12/);
});
