import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getElementPattern } from '../../src/lib/report/section5/astro-content';
import { blendLabel } from '../../mobile/src/lib/stoplightLabels';

const ELEMENTS = ['Fire', 'Earth', 'Air', 'Water'] as const;

// Sun, Moon and Rising in three different elements used to be named after only two of them,
// picked in a fixed order (fire, earth, air, water). A Libra Sun, Aries Moon, Scorpio Rising chart
// read "Fire–air blend" and lost its water.
test('three different elements are named by the one that is missing, in any order', () => {
  for (const missing of ELEMENTS) {
    const three = ELEMENTS.filter((e) => e !== missing);
    const orders = [
      [three[0], three[1], three[2]], [three[0], three[2], three[1]],
      [three[1], three[0], three[2]], [three[1], three[2], three[0]],
      [three[2], three[0], three[1]], [three[2], three[1], three[0]],
    ];
    for (const order of orders) {
      const p = getElementPattern(order as string[]);
      assert.equal(p.label, `Three Elements, No ${missing}`, order.join(','));
      assert.equal(blendLabel(p.label), `Three elements, no ${missing.toLowerCase()}`);
      assert.match(p.friction, new RegExp(`^${missing} is the missing element`));
    }
  }
});

test('the reading for three elements never names the missing one as present', () => {
  for (const missing of ELEMENTS) {
    const present = ELEMENTS.filter((e) => e !== missing);
    const p = getElementPattern(present);
    for (const field of [p.pacing, p.change, p.emotion]) {
      assert.doesNotMatch(field.toLowerCase(), new RegExp(`\\b${missing.toLowerCase()}\\b`), `${missing}: ${field}`);
    }
    for (const e of present) {
      const text = [p.pacing, p.change, p.emotion].join(' ').toLowerCase();
      assert.match(text, new RegExp(`\\b${e.toLowerCase()}\\b`), `${missing}: ${e} is not mentioned`);
    }
  }
});

test('two elements and a dominant element still read as before', () => {
  assert.equal(getElementPattern(['Fire', 'Air', 'Air']).label, 'Air Dominant');
  assert.equal(getElementPattern(['Fire', 'Fire', 'Fire']).label, 'Fire Dominant');
  assert.equal(getElementPattern(['Fire', 'Air', 'Fire']).label, 'Fire Dominant');
  assert.equal(blendLabel('Fire-Air Blend'), 'Fire–air blend');
});

test('the founder-approved wording for "no earth" is used as written', () => {
  const p = getElementPattern(['Air', 'Fire', 'Water']);
  assert.equal(p.emotion, 'Air puts a name to it, fire acts on it, and water stays with it.');
  assert.match(p.gift, /^Range\. Each element has one strong voice in your Big Three/);
});
