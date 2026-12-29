/**
 * Detail sheets and Today, audit group A: the sheet uses the list's Go/Pause words, labels are sentence case,
 * long words no longer break mid-word, and names on the transit wheel sit above its lines.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildTransitCard } from '../../src/lib/app/transitCard';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const transitSheet = read('mobile/src/components/TransitSheet.tsx');
const planetSheet = read('mobile/src/components/PlanetSheet.tsx');

const input = { transiting: 'sun', natal: 'mercury', aspect: 'sextile', orb: 0.3, peak: true, applying: true } as const;
const vehicle = { type: 'Manifesting Generator', authority: 'Sacral' };

test('the transit card says how the contact feels, and leaves Go and Pause to the day', () => {
  assert.match(buildTransitCard({ ...input, nature: 'flow' }, vehicle).natureLine, /^An easy current$/);
  assert.match(buildTransitCard({ ...input, aspect: 'square', nature: 'friction' }, vehicle).natureLine, /^A point of resistance$/);
});

test('an easy transit opens the timing and never answers for the Authority', () => {
  const card = buildTransitCard({ ...input, nature: 'flow' }, vehicle);
  assert.doesNotMatch(card.meetIt.frame, /green light|\bGo\b/);
  assert.match(card.meetIt.frame, /the timing is open, not that the answer is yes/);
});

test('the transit sheet shows the same mark as the list, with the words written out', () => {
  assert.match(transitSheet, /<FeelMark kind=\{card\.nature\}/);
  assert.match(transitSheet, /natureText\(card\.natureLine\)/);
  assert.doesNotMatch(transitSheet, /NATURE_GLYPH/);
});

test('both sheets use sentence-case labels and fade text under the Close bar', () => {
  for (const sheet of [transitSheet, planetSheet]) {
    assert.doesNotMatch(sheet, /label=\{?["`][A-Z][A-Z ]{4,}/);
    assert.match(sheet, /<Sheet /);
  }
  assert.match(transitSheet, /Meet it through your Strategy and Authority/);
});

test('long words stay on one line in narrow columns', () => {
  assert.match(read('mobile/src/components/PersonalDial.tsx'), /numberOfLines=\{1\} adjustsFontSizeToFit/);
  const chart = read('mobile/src/app/(tabs)/chart.tsx');
  assert.match(chart, /label="Wallpaper" variant="ghost" fit/);
  assert.match(read('mobile/src/components/RoadStrip.tsx'), /challengeCell: \{ minWidth: 28/);
});

test('the sky card title and the bodygraph chip title sit on their own full-width line', () => {
  const sky = read('mobile/src/components/SkyTodayCard.tsx');
  assert.ok(sky.indexOf('The sky today') < sky.indexOf('<View style={styles.moonHead}>'));
  const chip = read('mobile/src/components/BodygraphChip.tsx');
  assert.ok(chip.indexOf('Your Vehicle today') < chip.indexOf('<View style={styles.row}>'));
  assert.match(chip, /Open your bodygraph<\/More>/);
});

test('names on the transit wheel are drawn after the lines, on a halo', () => {
  const wheel = read('mobile/src/components/TransitMiniWheel.tsx');
  const lines = wheel.indexOf('strokeDasharray');
  const names = wheel.indexOf('-h`}');
  assert.ok(lines > 0 && names > lines);
});
