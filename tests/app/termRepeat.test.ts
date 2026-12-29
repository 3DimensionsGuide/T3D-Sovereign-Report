import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildEntry, listEntries, withoutRepeat, type ChartContext } from '../../src/lib/app/glossary';

test('no term says its summary twice', () => {
  for (const { id } of listEntries()) {
    const e = buildEntry(id, {} as ChartContext)!;
    assert.ok(!e.body[0]?.startsWith(e.summary), id);
    assert.ok(e.body.length > 0, `${id} still has its explanation`);
  }
});

test('only the repeated sentence goes, the rest of the paragraph stays', () => {
  assert.deepEqual(withoutRepeat('One.', ['One. Two.', 'Three.']), ['Two.', 'Three.']);
  assert.deepEqual(withoutRepeat('One.', ['One.', 'Three.']), ['Three.']);
  assert.deepEqual(withoutRepeat('One.', ['Two.']), ['Two.']);
});

test('the "In your chart" line is a sentence that does not repeat its label', () => {
  const numerology = { soulUrge: 3, pinnacles: [{ number: 3 }], lifePath: 7 } as unknown as ChartContext['numerology'];
  assert.equal(buildEntry('num:3', { numerology } as ChartContext)!.yours, 'This number is your Soul Urge and one of your Pinnacles.');
  assert.equal(buildEntry('num:7', { numerology } as ChartContext)!.yours, 'This number is your Life Path.');
});
