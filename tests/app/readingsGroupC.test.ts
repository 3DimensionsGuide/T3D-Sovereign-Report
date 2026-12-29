import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { appCommas, karmicLessonsNote } from '../../src/lib/app/appCopy';
import { personalPlanetsNote } from '../../src/lib/app/stoplightReading';
import {
  OUTER_PLANETS_MECHANISM, PERSONAL_PLANETS_MECHANISM, SOCIAL_PLANETS_MECHANISM,
} from '../../src/lib/report/advanced/stoplight/stoplight-content';
import { HIDDEN_PASSION_MECHANISM, KARMIC_LESSONS_MECHANISM } from '../../src/lib/report/advanced/road/road-content';
import { VARIABLES_MECHANISM } from '../../src/lib/report/tokens';

const read = (p: string) => readFileSync(p, 'utf8');

test('Today and the Authority intro call the third lens the Stoplight, not "the sky"', () => {
  const triad = read('src/lib/app/triadToday.ts');
  assert.match(triad, /and the Stoplight is \$\{skyWord\} \$\{dayWord\}\./);
  assert.match(triad, /the Road and the Stoplight are not pushing against it/);
  assert.doesNotMatch(triad, /the Road and the sky|and the sky is \$\{skyWord\}/);
  assert.match(read('mobile/src/components/readings/VehicleReading.tsx'), /Everything else, including the Stoplight, is information\./);
});

test('Strategy keeps its capital in the Type card heading', () => {
  assert.match(read('mobile/src/components/readings/VehicleReading.tsx'), /<Block pull label="Your Strategy in practice"/);
});

test('the Karmic Lessons intro opens on what it is, not as an instruction', () => {
  const t = karmicLessonsNote(KARMIC_LESSONS_MECHANISM);
  assert.match(t, /^This comes from the same letter count, but looks at what is missing instead of what repeats\. Any digit/);
  assert.match(read('src/app/api/app/numerology/route.ts'), /karmicLessonsNote\(KARMIC_LESSONS_MECHANISM\)/);
});

test('the Mercury, Venus and Mars intro names all three in one sentence', () => {
  const t = personalPlanetsNote(PERSONAL_PLANETS_MECHANISM);
  assert.match(t, /Mercury shapes how you think, Venus what you value and Mars how you act\./);
  assert.doesNotMatch(t, /Mercury shows how you think/);
});

test('two rulers are "Your chart rulers"', () => {
  assert.match(read('mobile/src/components/readings/StoplightReading.tsx'), /\/\\band\\b\/\.test\(data\.ruler\.ruler\) \? 'YOUR CHART RULERS' : 'YOUR CHART RULER'/);
});

test('the reading intros leave out the comma before "and" in a list', () => {
  const intros = [
    personalPlanetsNote(PERSONAL_PLANETS_MECHANISM),
    appCommas(SOCIAL_PLANETS_MECHANISM),
    appCommas(OUTER_PLANETS_MECHANISM),
    appCommas(HIDDEN_PASSION_MECHANISM),
    appCommas(VARIABLES_MECHANISM),
  ];
  for (const t of intros) {
    assert.doesNotMatch(t, /Sun, Moon, and Rising|Mercury, Venus, and Mars|Uranus, Neptune, and Pluto|Soul Urge, and Personality|Perspective, and Motivation/, t.slice(0, 60));
  }
  assert.match(intros[0]!, /Your Sun, Moon and Rising get the spotlight/);
  assert.match(intros[2]!, /^Uranus, Neptune and Pluto move so slowly/);
  // A comma that joins two clauses is left alone.
  assert.equal(appCommas('It moves, and it changes.'), 'It moves, and it changes.');
});
