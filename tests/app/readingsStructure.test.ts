import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readableParagraphs, sentences, summaryLine } from '../../mobile/src/lib/copyText';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url).pathname, 'utf8');
const blocks = read('mobile/src/components/ReadingBlocks.tsx');
const screen = read('mobile/src/app/(tabs)/readings.tsx');

test('the pinned bar is the section chips, with the one being read lit', () => {
  assert.match(blocks, /export function PinnedSections/);
  assert.match(blocks, /const on = e\.id === currentId;/);
  assert.match(blocks, /accessibilityState=\{\{ selected: on \}\}/);
  for (const f of ['StickyMiniBody', 'StickyMiniRoad', 'StickyMiniWheel']) {
    assert.match(read(`mobile/src/components/readings/${f}.tsx`), /<PinnedSections /, f);
  }
  // It pins when the "In this reading" row leaves the screen, and the providers wrap the Screen so the bar can read them.
  assert.match(screen, /contentsBottom\.current > 0 && y > contentsBottom\.current/);
  assert.ok(screen.indexOf('<ReadingJumpProvider') < screen.indexOf('<Screen '), 'providers wrap the screen');
});

test('sentences split at a full stop before a capital, and keep quotes and numbers whole', () => {
  assert.deepEqual(sentences('One here. Two “quoted” here! 3 days. Four?'), ['One here.', 'Two “quoted” here!', '3 days.', 'Four?']);
  assert.deepEqual(sentences('No split in 3.5 degrees here.'), ['No split in 3.5 degrees here.']);
});

test('a closed card summary is whole sentences, never cut mid-word', () => {
  const text = 'Your Sacral says yes or no before your mind. It is a body response. Trust it over the long lists your head writes.';
  assert.equal(summaryLine(text), 'Your Sacral says yes or no before your mind. It is a body response.');
  const long = `${'word '.repeat(40).trim()}, and then more words follow here.`;
  const s = summaryLine(long);
  assert.ok(s.endsWith('…') && s.length <= 141, s);
  assert.doesNotMatch(s, /\bwor…$/, 'no word is cut');
  assert.doesNotMatch(blocks, /numberOfLines=\{open \? undefined : 3\}/);
});

test('a long passage opens with its key sentence and continues in two-sentence paragraphs', () => {
  const text = 'Lead sentence here. ' + 'Another sentence with detail. '.repeat(12);
  const r = readableParagraphs(text);
  assert.equal(r.lead, 'Lead sentence here.');
  assert.equal(r.paragraphs.length, 6);
  assert.equal(readableParagraphs('Short text.').lead, null);
  assert.match(blocks, /lead: \{ fontFamily: fonts\.displayItalic/);
});
