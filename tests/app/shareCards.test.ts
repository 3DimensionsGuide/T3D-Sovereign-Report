import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { hasShapes, inFirstPerson, SHARE_KINDS, signalLine, startKind } from '../../mobile/src/lib/shareCards';
import type { LampState, TriadToday } from '../../mobile/src/lib/triadTypes';
import { isAppEvent } from '../../src/lib/app/events';

const read = (p: string) => readFileSync(p, 'utf8');
const day = (vehicle: LampState, road: LampState, stoplight: LampState, lead: string | null): TriadToday => ({
  signal: { overall: { state: 'slow', reason: '' }, vehicle: { state: vehicle, reason: 'v' }, road: { state: road, reason: 'r' }, stoplight: { state: stoplight, reason: 's' } },
  vehicle: { heading: 'Manifesting Generator', strategy: null, authority: null, cue: null },
  road: { numberText: '4', label: 'Build', theme: '', leanIn: '', watchFor: '', universalLabel: '' },
  stoplight: { moon: '', lead: lead ? { title: lead, natureLine: '', invitation: '' } : null, quiet: null },
  frame: '', steps: [], closing: '',
});

test('the line under the signal comes from the lens that set it', () => {
  assert.equal(signalLine(day('go', 'slow', 'pause', 'Saturn opposes your Sun')), 'Saturn opposes my Sun');
  assert.equal(signalLine(day('go', 'pause', 'slow', 'Saturn opposes your Sun')), 'Personal Day 4: Build');
  assert.equal(signalLine(day('pause', 'go', 'go', null)), 'Manifesting Generator');
  assert.equal(signalLine(day('go', 'go', 'go', null)), 'A quiet sky');
  assert.equal(signalLine(day('go', 'go', 'slow', null)), null, 'never "a quiet sky" under a Slow it caused');
  assert.equal(signalLine({ ...day('go', 'go', 'go', null), signal: null }), null);
  assert.equal(inFirstPerson('Moon meets your Moon'), 'Moon meets my Moon');
});

test('every picture has a whole name, and a link can open any of them', () => {
  assert.deepEqual(SHARE_KINDS.map((k) => k.value), ['today', 'vehicles', 'sigil', 'profile', 'carousel', 'wallpaper']);
  for (const k of SHARE_KINDS) { assert.ok(k.label.length <= 12, k.label); assert.equal(startKind(k.value), k.value); }
  assert.equal(startKind(undefined), 'today');
  assert.equal(startKind('nonsense'), 'today');
  assert.deepEqual(SHARE_KINDS.filter((k) => !hasShapes(k.value)).map((k) => k.value), ['carousel', 'wallpaper']);
  assert.match(read('mobile/src/components/intro/IntroFlow.tsx'), /pathname: '\/share-card', params: \{ kind: 'profile' \}/);
});

test('words on a share picture never grow with the phone text size, and nothing is saved before it is ready', () => {
  for (const f of ['SignalShareCard', 'VehiclesShareCard', 'SigilShareCard', 'TriadShareCard', 'CarouselShareCard']) {
    const c = read(`mobile/src/components/${f}.tsx`);
    assert.doesNotMatch(c, /<Text\b/, `${f} uses CardText`);
    assert.match(c, /<ShareCanvas /);
  }
  assert.match(read('mobile/src/components/ShareCardParts.tsx'), /<Text allowFontScaling=\{false\}/);
  assert.match(read('mobile/src/app/share-card.tsx'), /disabled=\{!picture \|\|/);
});

test('a visit from any shared picture is counted, and nothing else is', () => {
  for (const r of ['card-profile', 'card-today', 'card-sigil', 'card-vehicles', 'card-carousel']) assert.ok(isAppEvent(`visit_${r}`), r);
  assert.ok(!isAppEvent('visit_card-wallpaper'));
});
