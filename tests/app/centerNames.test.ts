import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { centerName } from '../../src/lib/app/centerName';
import { buildEntry } from '../../src/lib/app/glossary';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url).pathname, 'utf8');

test('centerName says "Center" once, and the G Center is not "G center"', () => {
  assert.equal(centerName('g_center'), 'G Center');
  assert.equal(centerName('ajna'), 'Ajna Center');
  assert.equal(centerName('solar_plexus'), 'Solar Plexus Center');
  assert.doesNotMatch(centerName('unknown_center'), /Center Center/);
});

test('gate and channel glossary entries never say "Center Center"', () => {
  for (const id of ['hd:gate:10', 'hd:gate:11', 'hd:gate:25', 'hd:channel:10-20']) {
    const e = buildEntry(id, {});
    assert.ok(e, id);
    assert.doesNotMatch(e!.body.join(' '), /Center Center|center Center/, id);
  }
  assert.doesNotMatch(read('mobile/src/components/VehicleToday.tsx'), /\{g\.center\} Center/);
});
