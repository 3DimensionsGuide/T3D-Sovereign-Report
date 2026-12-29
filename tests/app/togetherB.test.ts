/**
 * Together, group B: Dominance is split by who carries the channel, the open Throat note follows the
 * open person's Type, the invite button is outlined beside "Add someone", the other person's Authority
 * question is framed as one to ask them, and the tempo card wears the Vehicle mark.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildConnections } from '../../src/lib/app/relationshipPieces';
import { buildCenterEffects, type CenterKnowledge } from '../../src/lib/app/relationshipExtras';

const labels = { you: 'You', them: 'Nikea' };
const known = { you: true, them: true };
const gk = (gates: number[]) => ({ sure: new Set(gates), possible: new Set(gates) });
const ck = (centers: string[]): CenterKnowledge => ({ sure: new Set(centers), possible: new Set(centers) });

test('Dominance rows say who carries the channel, and each side has its own note', () => {
  // You carry 20-34; Nikea carries 3-60.
  const c = buildConnections(gk([20, 34]), gk([3, 60]), labels, known);
  const dom = c.items.filter((i) => i.kind === 'dominance');
  assert.deepEqual(dom.map((i) => i.bringer).sort(), ['them', 'you']);
  const kind = c.kinds.find((k) => k.kind === 'dominance')!;
  assert.equal(kind.bySide!.you.mark, 'You bring it');
  assert.equal(kind.bySide!.them.mark, 'Nikea brings it');
  assert.equal(kind.bySide!.you.watch, 'The channel is part of how you are made, so Nikea may feel it strongly. It helps to let Nikea take in as much of it as feels right.');
  assert.equal(kind.bySide!.them.watch, 'The channel is part of how Nikea is made, so it is not something to change. It helps to see it as theirs, and to notice how much of it you want around you.');
  assert.equal(c.kinds.find((k) => k.kind === 'companionship')!.bySide, undefined);
});

test('the open Throat note follows the open person\'s Type', () => {
  const throatFor = (type: string | null) =>
    buildCenterEffects(ck(['throat']), ck([]), labels, known, { you: 'Manifesting Generator', them: type })
      .items.find((i) => i.center === 'Throat')!.grows;
  assert.equal(throatFor('Generator'), 'Waiting for something to respond to, or being asked yes-or-no questions, tends to help Nikea\'s words land better.');
  assert.match(throatFor('Manifesting Generator'), /^Waiting for something to respond to/);
  assert.equal(throatFor('Projector'), 'Waiting for the right moment or an invitation tends to help Nikea\'s words land better.');
  assert.equal(throatFor('Manifestor'), 'Waiting for the right moment tends to help Nikea\'s words land better.');
  assert.doesNotMatch(throatFor('Generator') + throatFor(null), /invitation/);
  const mine = buildCenterEffects(ck([]), ck(['throat']), labels, known, { you: 'Generator', them: 'Projector' })
    .items.find((i) => i.center === 'Throat')!.grows;
  assert.match(mine, /help your words land better\.$/);
});

test('the phone splits Dominance, frames the partner question, and fixes the tempo mark', () => {
  const t = readFileSync('mobile/src/components/practice/Together.tsx', 'utf8');
  assert.match(t, /function connectionGroups\(/);
  assert.match(t, /k\.bySide && rows\.every\(\(r\) => r\.bringer\)/);
  assert.match(t, /`A question to ask \$\{p\.label\}`/);
  assert.match(t, /borderLeftColor: colors\.vehicle \}\]\}>\s*<LensLabel lens="vehicle">\{sc\("YOUR TEMPO"\)\}/);
  assert.doesNotMatch(t, /· Together`/);
});

test('"Send an invite" is outlined on the My Tribe list and is the main button on My Chart', () => {
  assert.match(readFileSync('mobile/src/components/InviteCard.tsx', 'utf8'), /variant=\{secondary \? 'ghost' : 'main'\}/);
  assert.match(readFileSync('mobile/src/components/practice/Tribe.tsx', 'utf8'), /<InviteCard secondary \/>/);
  assert.match(readFileSync('mobile/src/app/(tabs)/chart.tsx', 'utf8'), /<InviteCard \/>/);
});
