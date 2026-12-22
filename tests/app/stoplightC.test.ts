import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { blendLabel, corePattern, degreesOnly, dropWatchFor, planetBadge } from '../../mobile/src/lib/stoplightLabels';
import { houseLine } from '../../mobile/src/lib/houseNames';

const screen = readFileSync(new URL('../../mobile/src/components/readings/StoplightReading.tsx', import.meta.url), 'utf8');

test('Big Three cards name the sign once; the section says which lens', () => {
  assert.equal(degreesOnly("6°36' Aries", 'Aries'), '6°36′');
  assert.equal(degreesOnly("12°05' Scorpio", 'Scorpio'), '12°05′');
  assert.match(screen, /title="Tropical Big Three"/);
  assert.doesNotMatch(screen, /\$\{prefix\} (Sun|Moon|Rising) in/);
});

test('every house is named one way: "12th house · Inner life and hidden terrain"', () => {
  assert.equal(houseLine(12), '12th house · Inner life and hidden terrain');
  assert.equal(houseLine(1), '1st house · Identity and first impression');
  assert.equal(houseLine(null), null);
  assert.match(screen, /Where it shines: \$\{houseLine\(lens\.sun\.house\)\}/);
  assert.match(screen, /Where it shows up: \$\{houseLine\(nodes\.north\.house\)\}/);
  assert.doesNotMatch(screen, /houseLabel|\(HOUSE \$\{/);
});

test('core pattern reads in plain words', () => {
  assert.deepEqual(corePattern('Complementary flow — Libra Sun, Aries Moon'), { title: 'Libra Sun, Aries Moon', subtitle: 'Complementary flow' });
  assert.equal(blendLabel('Fire-Air Blend'), 'Fire–air blend');
  assert.equal(blendLabel('Cardinal Dominant'), 'Mostly cardinal');
  assert.equal(blendLabel('Water Dominant'), 'Mostly water');
  assert.equal(blendLabel('Cardinal + Fixed'), 'Cardinal and fixed');
  assert.match(screen, /label="THE FRICTION" text=\{data\.sunMoon\.tension\}/);
  assert.doesNotMatch(screen, /THE TENSION/);
});

test('aspects say "tight", timing badges are glyphs, and Watch for is not said twice', () => {
  assert.doesNotMatch(screen, /very tight/);
  assert.equal(planetBadge('Moon'), '☽');
  assert.equal(planetBadge('the Sun'), '☉');
  assert.equal(planetBadge('North Node'), '☊');
  assert.equal(dropWatchFor('Watch for mood mistaken for signal.'), 'Mood mistaken for signal.');
  assert.equal(dropWatchFor('Maintaining the appearance of balance.'), 'Maintaining the appearance of balance.');
  assert.doesNotMatch(screen, /\.slice\(0, 2\)\}/);
});
