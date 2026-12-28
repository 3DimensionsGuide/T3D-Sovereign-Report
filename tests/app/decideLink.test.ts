import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cameFrom, decideParams, readTransit, type Transit } from '../../mobile/src/lib/decideLink';

const read = (p: string) => readFileSync(`mobile/src/${p}`, 'utf8');
const saturn: Transit = { body: 'saturn', natal: 'moon', aspect: 'square', nature: 'friction', windowEnd: '2027-03-09' };

test('the transit arrives in Decide exactly as it left Timeline', () => {
  assert.deepEqual(readTransit(decideParams(saturn)), saturn);
});

test('Decide says what the transit is, until when, and that the Authority decides', () => {
  assert.deepEqual(cameFrom(saturn, '2026-12-28'), {
    kind: 'friction',
    title: 'You came from: Saturn squares your Moon',
    line: 'Pause, until March 9. This is timing to weigh, not your answer. Your Authority decides.',
  });
  assert.match(cameFrom({ ...saturn, nature: 'flow', windowEnd: '2029-03-09' }, '2026-12-28')!.line, /^Go, until March 9, 2029\./);
  assert.equal(cameFrom(saturn, '2027-03-10'), null, 'gone once the transit is over');
});

test('a broken link carries nothing', () => {
  const good = decideParams(saturn);
  for (const bad of [{ transit: 'vulcan' }, { natal: 'elbow' }, { aspect: 'sideways' }, { nature: 'doom' }, { until: 'soon' }, { until: '' }]) {
    assert.equal(readTransit({ ...good, ...bad }), null);
  }
  assert.equal(readTransit({}), null);
});

test('the transit never picks an answer: only today’s signal does', () => {
  const flow = read('components/practice/DecideFlow.tsx');
  assert.equal(flow.match(/\bfrom\b[^\n]*setAnswers|setAnswers[^\n]*\bfrom\b/g), null);
  assert.match(flow, /stoplight: today\.choice/);
  assert.ok(flow.indexOf('Picked for you from today’s sky') < flow.indexOf('{from.title}'), 'today’s signal comes first');
});

test('the link is on the road card, and changing tabs inside Practice lets go of the transit', () => {
  assert.match(read('components/RoadHero.tsx'), /<DecideLink transit=\{s\} \/>/);
  assert.match(read('app/(tabs)/practice.tsx'), /const pick = \(next: Mode\) => \{ setFrom\(null\); setMode\(next\); \};/);
});
