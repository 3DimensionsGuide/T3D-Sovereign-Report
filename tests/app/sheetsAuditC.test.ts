/**
 * Detail sheets and Today, audit group C: copy and order. The transit sheet says the planet and the angle in
 * two whole paragraphs and its timing line no longer contradicts itself; the sky card keeps the Moon together,
 * then the Sun, then the full sky; the planet list runs Sun to Pluto; and a few words are made consistent.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildTransitCard } from '../../src/lib/app/transitCard';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const vehicle = { type: 'Manifesting Generator', authority: 'Sacral' };

test('"What it is" gives the planet and the angle as two whole paragraphs', () => {
  const card = buildTransitCard(
    { transiting: 'sun', natal: 'mercury', aspect: 'sextile', nature: 'flow', orb: 0.3, peak: true, applying: true },
    vehicle,
  );
  const [planet, angle] = card.whatItIs.split('\n\n');
  assert.match(planet!, /^The Sun brings light/);
  assert.match(angle!, /^A sextile is a supportive angle\./);
  assert.match(read('mobile/src/components/TransitSheet.tsx'), /children\.split\(/);
});

test('the timing line no longer says "peak" and "still building" in one breath', () => {
  const peak = buildTransitCard(
    { transiting: 'sun', natal: 'mercury', aspect: 'sextile', nature: 'flow', orb: 0.3, peak: true, applying: true },
    vehicle,
  );
  assert.equal(peak.timingState, '0.3° from exact and still closing, so it is at full strength now.');
  assert.doesNotMatch(peak.timingState, /building toward/);
});

test('the sky card keeps the Moon together, then the Sun, then the full sky', () => {
  const sky = read('mobile/src/components/SkyTodayCard.tsx');
  const moonHouse = sky.indexOf('The Moon moves through your');
  const more = sky.indexOf('<Disclosure label="More about the Moon">');
  const sun = sky.indexOf('Sun at {sun.formatted}');
  const all = sky.indexOf('<Disclosure label="Where everything is now"');
  assert.ok(moonHouse < more && more < sun && sun < all);
  assert.match(sky, /Moon at \{moon\.formatted\}/);
});

test('the planet list reads Sun to Pluto while the ring stays in zodiac order', () => {
  const ring = read('mobile/src/components/SkyRing.tsx');
  assert.match(ring, /\[\.\.\.ring\.marks\]\.sort\(byListOrder\)/);
});

test('small words: center, Gate, and neutral challenge chips', () => {
  assert.doesNotMatch(read('mobile/src/app/(tabs)/chart.tsx'), /centre/);
  assert.match(read('mobile/src/lib/bodygraphChip.ts'), /in Gate \$\{g\.gate\}/);
  assert.doesNotMatch(read('mobile/src/components/RoadStrip.tsx'), /SIGNAL_COLOR\.friction/);
});
