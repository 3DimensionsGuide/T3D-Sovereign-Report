import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { centerGates, centerOutline, GLASS_CENTERS, GLASS_VIEW, glassHeight, hangingStubs } from '../../mobile/src/lib/glassBody';
import { centerFocusInfo } from '../../mobile/src/lib/bodygraphFocus';
import type { BodygraphData } from '../../mobile/src/charts/chartTypes';

const read = (p: string) => readFileSync(p, 'utf8');
const g = (gate: number, center: string, epoch: 'personality' | 'design') => ({ gate, line: 1, epoch, planet: 'sun', center });
const hd: BodygraphData = {
  type: 'Manifesting Generator', authority: 'Sacral', profile: '2/4', strategy: 'To Respond', notSelf: '', incarnationCross: '',
  definedCenters: ['throat', 'g_center'], undefinedCenters: ['head', 'ajna', 'heart', 'solar_plexus', 'sacral', 'spleen', 'root'],
  channels: [{ gates: [10, 20], name: 'Awakening', fromCenter: 'g_center', toCenter: 'throat', activatedBy: 'both' }],
  gates: [g(20, 'throat', 'personality'), g(20, 'throat', 'design'), g(35, 'throat', 'design'), g(10, 'g_center', 'design'), g(61, 'head', 'personality')],
};

test('every Center can be touched inside the part of the picture that shows, and no two touch areas share a middle', () => {
  assert.equal(GLASS_CENTERS.length, 9);
  for (const c of GLASS_CENTERS) {
    assert.ok(c.x > 26 && c.x < 364, c.id);
    assert.ok(c.y > GLASS_VIEW.top + 20 && c.y < GLASS_VIEW.top + GLASS_VIEW.height - 20, c.id);
    for (const o of GLASS_CENTERS) if (o !== c) assert.ok(Math.hypot(o.x - c.x, o.y - c.y) > 44, `${c.id} ${o.id}`);
    assert.match(centerOutline(c.id), /^M [\d.]+ [\d.]+ (L [\d.]+ [\d.]+ )+Z$/);
  }
  assert.equal(glassHeight(390), GLASS_VIEW.height);
  assert.equal(centerOutline('nothing'), '');
});

test('a Center lists its gates once each, with the side they come from', () => {
  assert.deepEqual(centerGates(hd, 'throat'), [{ gate: 20, side: 'both' }, { gate: 35, side: 'design' }]);
  assert.deepEqual(centerGates(hd, 'root'), []);
});

test('the dashed lines are exactly the gates the sentence names', () => {
  for (const id of ['throat', 'g_center', 'head', 'root']) {
    const drawn = [...new Set(hangingStubs(hd, id).map((s) => s.gate))];
    assert.deepEqual(drawn, centerFocusInfo(hd, id).hanging, id);
  }
});

test('My Chart cards share one surface with no side stripe, and the arrow shows a card opens', () => {
  const card = read('mobile/src/components/TriadCard.tsx');
  assert.match(card, /card: \{ backgroundColor: themes\.chart\.surface/);
  assert.doesNotMatch(card, /borderLeft|AccentView/);
  assert.match(card, /<LensTile lens=\{lens\}/);
  assert.match(card, /<Chevron open=\{more\}/);
});

test('Today and My Chart carry the same round share button, each opening on its own picture', () => {
  assert.match(read('mobile/src/app/(tabs)/today.tsx'), /<ShareButton label="Share today's signal" kind="today" \/>/);
  assert.match(read('mobile/src/app/(tabs)/chart.tsx'), /<ShareButton label="Share your Sigil" kind="sigil" \/>/);
  assert.match(read('mobile/src/components/ShareButton.tsx'), /width: 48, height: 48/);
});
