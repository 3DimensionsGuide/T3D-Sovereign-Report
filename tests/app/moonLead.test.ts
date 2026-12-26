/**
 * Founder rule: a brief Moon contact does not override a slower planet's contact for the Stoplight, but
 * it is acknowledged. When the Moon is the only contact, it still leads.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { moonNote, pickLead } from '../../src/lib/app/skyLead';
import { todayLight } from '../../src/lib/app/practiceSignal';

type H = Parameters<typeof pickLead>[0][number];
const moonTrine = { transiting: 'moon', natal: 'moon', aspect: 'trine', nature: 'flow', orb: 0.3, peak: true, applying: true } as H;
const saturnOpp = { transiting: 'saturn', natal: 'sun', aspect: 'opposition', nature: 'friction', orb: 0.6, peak: true, applying: false } as H;
const sky = (...t: H[]) => ({ transits: t }) as unknown as Parameters<typeof todayLight>[0];

test('a closer Moon contact does not lead over a slower one, and is named', () => {
  const { lead, moon } = pickLead([moonTrine, saturnOpp]);
  assert.equal(lead, saturnOpp);
  assert.equal(moon, moonTrine);
  assert.equal(moonNote(moon), 'The Moon also trines your Moon: an easy current that passes within the day.');
});

test('the Moon leads when it is the only contact, with nothing to acknowledge', () => {
  assert.deepEqual(pickLead([moonTrine]), { lead: moonTrine, moon: null });
  assert.deepEqual(pickLead([saturnOpp, moonTrine]), { lead: saturnOpp, moon: null });
  assert.deepEqual(pickLead([]), { lead: null, moon: null });
});

test('the Decide signal reads Saturn, then acknowledges the Moon', () => {
  const t = todayLight(sky(moonTrine, saturnOpp));
  assert.equal(t.choice, 'red');
  assert.equal(t.reason,
    'Saturn opposes your Sun: at its peak, with friction. Give it room. The Moon also trines your Moon: an easy current that passes within the day.');
  assert.equal(todayLight(sky(moonTrine)).choice, 'green');
});

test('the Today tab uses the same lead', () => {
  const src = readFileSync(new URL('../../src/lib/app/triadToday.ts', import.meta.url), 'utf8');
  assert.match(src, /const \{ lead: hit, moon \} = pickLead\(sky\.transits\);/);
  assert.match(src, /moonNote: moonNote\(moon\),/);
  assert.doesNotMatch(src, /sky\.transits\[0\]/);
});

test('on the Today tab the Moon sentence is its own line, shown whether the row is open or closed', async () => {
  const { buildDailySignal } = await import('../../src/lib/app/signal');
  const s = buildDailySignal({
    personal: { number: 5, root: null, label: 'Change' },
    top: { nature: 'friction', peak: true },
    topTitle: 'Saturn opposes your Sun',
    vehicle: null,
    moonNote: 'The Moon also trines your Moon: an easy current that passes within the day.',
  });
  assert.equal(s.stoplight.reason, 'Saturn opposes your Sun: at its peak, with friction. Give it room.');
  assert.equal(s.stoplight.note, 'The Moon also trines your Moon: an easy current that passes within the day.');
  const row = readFileSync(new URL('../../mobile/src/components/SignalLamp.tsx', import.meta.url), 'utf8');
  assert.match(row, /\{lamp\?\.note \? <Text maxFontSizeMultiplier=\{1\.3\} style=\{styles\.rowText\}>\{lamp\.note\}<\/Text> : null\}/);
});
