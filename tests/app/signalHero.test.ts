/** Today's glass lamp: which lens is quoted, where the word sits, and how the light behaves. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { heroSize, leadLamp, leadReason } from '../../mobile/src/lib/signalHero';
import type { DailySignal, LampState } from '../../mobile/src/lib/triadTypes';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const lamp = (state: LampState, reason: string) => ({ state, reason });
const day = (v: LampState | null, r: LampState, s: LampState): DailySignal => ({
  overall: lamp('slow', ''), vehicle: v ? lamp(v, 'Vehicle.') : null, road: lamp(r, 'Road.'), stoplight: lamp(s, 'Stoplight.'),
});

test('the most careful lens is quoted; a tie goes Stoplight, Road, Vehicle', () => {
  assert.equal(leadReason(day('go', 'slow', 'pause')), 'Stoplight.');
  assert.equal(leadReason(day('pause', 'slow', 'go')), 'Vehicle.');
  assert.equal(leadReason(day('go', 'slow', 'go')), 'Road.');
  assert.equal(leadReason(day('go', 'go', 'go')), 'Stoplight.');
  assert.equal(leadLamp(day(null, 'pause', 'pause')).reason, 'Stoplight.');
});

test('the real Saturn day keeps both of its short sentences', () => {
  const s = day('go', 'slow', 'pause');
  s.stoplight.reason = 'Saturn opposes your Sun: at its peak, with friction. Give it room.';
  assert.equal(leadReason(s), s.stoplight.reason);
});

test('the word stays right under the lens on every phone width', () => {
  assert.deepEqual(heroSize(390), { artHeight: 430, wordTop: 398 });
  for (const w of [320, 375, 393, 402, 430, 440]) {
    const h = heroSize(w);
    assert.ok(Math.abs(h.wordTop / w - 398 / 390) < 0.005, `${w}`);
    assert.ok(h.artHeight > h.wordTop);
  }
  assert.equal(heroSize(0).artHeight, 430);
});

test('every lamp has a lit and a dark picture', () => {
  const art = read('mobile/src/components/LampArt.tsx');
  for (const f of ['go', 'slow', 'pause', 'go-off', 'slow-off', 'pause-off']) {
    assert.ok(existsSync(`mobile/assets/images/lamp/lamp-${f}.webp`), f);
    assert.ok(art.includes(`lamp-${f}.webp`), f);
  }
});

test('the light stops breathing off screen and never flickers with Reduce Motion', () => {
  const art = read('mobile/src/components/LampArt.tsx');
  assert.match(art, /!state \|\| reduce \|\| !focused/);
  assert.match(art, /cancelAnimation\(breath\)/);
  assert.match(art, /else if \(reduce\) \{\s*light\.value = 1;/);
});

test('the Moon note is shown without a tap, and the tally still says conditions, not a decision', () => {
  const hero = read('mobile/src/components/SignalHero.tsx');
  assert.match(hero, /\{note \? <Text/);
  assert.match(hero, /lampTally\(signal\)/);
  assert.match(hero, /accessibilityState=\{\{ expanded: isOpen \}\}/);
});

test('pages run to the bottom of the phone and leave their own room at the end', () => {
  assert.match(read('mobile/src/components/Screen.tsx'), /edges=\{\['top'\]\}/);
  assert.match(read('mobile/src/components/Screen.tsx'), /inTabs \? tabBarRoom\([^:]*: space\.xxl \+ insetBottom/);
});
