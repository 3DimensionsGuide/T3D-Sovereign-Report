/** Go, Slow and Pause belong to a day, a lens on that day, or a decision. One transit says how it feels, with its own mark. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { natureText } from '../../mobile/src/lib/skyText';

const read = (p: string) => readFileSync(`mobile/src/${p}`, 'utf8');
const files = readdirSync('mobile/src', { recursive: true, encoding: 'utf8' }).filter((f) => /\.tsx?$/.test(f));
const lens = read('components/Lens.tsx');

test('no single contact is ever called Go or Pause', () => {
  assert.match(lens, /FEEL_LABEL: Record<FeelKind, string> = \{ flow: 'Easy', friction: 'Friction', neutral: 'Neutral' \}/);
  for (const f of files) {
    const code = read(f);
    assert.doesNotMatch(code, /TIMING_LABEL|SIGNAL_LABEL/, f);
    assert.doesNotMatch(code, /flow: 'Go'|friction: 'Pause'/, f);
    assert.doesNotMatch(code, /\{(flow|friction)\} (Go|Pause)/, f);
  }
  const wheel = read('components/TransitMiniWheel.tsx');
  assert.match(wheel, /Easy: solid line/);
  assert.match(wheel, /Friction: dashed line/);
});

test('the Go, Slow and Pause shapes are drawn only from a lamp, never from how a contact feels', () => {
  for (const f of files) {
    for (const m of read(f).matchAll(/<SignalMarker kind=\{([^}]+)\}/g)) {
      assert.match(m[1]!, /SHAPE\[|LAMP_SHAPE\[/, `${f}: ${m[1]}`);
    }
  }
  // And the two sets of shapes have nothing in common.
  const mark = lens.slice(lens.indexOf('export function FeelMark'), lens.indexOf('/** A lens icon followed'));
  assert.doesNotMatch(mark, /<Rect|<Polygon/);
});

test('every mark for a contact has its word beside it', () => {
  for (const f of files.filter((x) => x !== 'components/Lens.tsx' && x !== 'components/AspectIcon.tsx')) {
    const code = read(f);
    if (/<FeelMark /.test(code)) assert.match(code, /FEEL_LABEL\[|natureText\(|Easy: solid|from\.line/, f);
  }
});

test('the short description reads the same from a new server and an old saved copy', () => {
  assert.equal(natureText('An easy current'), 'An easy current');
  assert.equal(natureText('Go · an easy current'), 'An easy current');
  assert.equal(natureText('Pause · a point of resistance'), 'A point of resistance');
});

test('Decide names the lens it picked for you, not the whole day', () => {
  const flow = read('components/practice/DecideFlow.tsx');
  assert.match(flow, /Today’s Stoplight: /);
  assert.doesNotMatch(flow, /Today’s signal: /);
});
