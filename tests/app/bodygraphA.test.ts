/**
 * My Chart → Bodygraph, group A (Dec 21, 2026): a center's one-line meaning never contradicts the reader's chart,
 * channels are written low to high everywhere, a gate sheet does not repeat its keynote, channel rows never break
 * mid-row, no divider under a last row, and the gate "In your chart" line uses Personality and Design.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { channelSpan } from '../../mobile/src/lib/copyText';
import { gateYoursLine } from '../../src/lib/app/glossary';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const glossary = read('src/lib/app/glossary.ts');
const panels = read('mobile/src/components/ChartPanels.tsx');

test('a center sheet names both states in its one-line meaning', () => {
  assert.match(glossary, /`Defined: \$\{cap\.title\}\. Open: \$\{open\.title\}\.`/);
});

test('channels are written low to high, on the sheets and in the app', () => {
  assert.equal(channelSpan([34, 20]), '20–34');
  assert.match(glossary, /title: `\$\{ch\.name\} \(\$\{channelSpan\(ch\.gates\)\}\)`/);
  assert.doesNotMatch(panels, /\{ch\.gates\[0\]\}–\{ch\.gates\[1\]\}/);
});

test('a gate sheet does not repeat its keynote in the body', () => {
  assert.doesNotMatch(glossary, /sits in the \$\{centerName\(k\.center\)\}\. \$\{k\.coreMeaning\}/);
  assert.match(glossary, /`It sits in the \$\{centerName\(k\.center\)\}/);
});

test('channel rows put the name over its gates; lists end without a divider', () => {
  assert.match(panels, /<PlacementText name=\{ch\.name\} placement=\{`\$\{channelSpan\(ch\.gates\)\} · \$\{EPOCH_LABEL/);
  assert.match(panels, /style=\{\[styles\.gateTableRow, i === planets\.length - 1 && styles\.rowLast\]\}/);
});

test('the gate "In your chart" line is a sentence in Personality and Design', () => {
  assert.equal(
    gateYoursLine(18, [{ planet: 'Sun', epoch: 'personality', line: 4 }, { planet: 'Jupiter', epoch: 'design', line: 3 }]),
    'You have Gate 18 twice: your Personality Sun in line 4 and your Design Jupiter in line 3.',
  );
  assert.equal(gateYoursLine(5, [{ planet: 'Mars', epoch: 'design', line: 2 }]), 'You have Gate 5 through your Design Mars in line 2.');
  assert.doesNotMatch(glossary, /'\(conscious\)'/);
});
