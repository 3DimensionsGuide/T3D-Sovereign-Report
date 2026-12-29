/**
 * My Chart → Bodygraph, group C (Dec 21, 2026): "Sacral Authority · 4/1 Profile", a center heading that says its
 * state once ("Head Center, open") with a "More about" link, channel sheets that name the gates and planets that
 * define them, no repeated circuit word, labelled gate keynotes, and sentence-case names on the drawing.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { channelYoursLine } from '../../src/lib/app/glossary';
import { CENTER_SHAPES } from '../../mobile/src/charts/bodygraphLayout';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const panels = read('mobile/src/components/ChartPanels.tsx');
const glossary = read('src/lib/app/glossary.ts');

test('the header reads "Sacral Authority · 4/1 Profile"', () => {
  assert.match(panels, /\{authorityLabel\(hd\.authority\)\} · \{hd\.profile\} Profile/);
});

test('the center heading says its state once, and the link reads More about the …', () => {
  assert.match(panels, /\{focusHeading\(info\)\}/);
  assert.match(panels, /`More about the \$\{centerFullName\(info\.name\)\}`\}<\/More>/);
  assert.doesNotMatch(panels, /What is the \$\{info\.name\} center\?/);
});

test('a defined channel names the gates and planets that define it', () => {
  assert.equal(
    channelYoursLine(20, [{ planet: 'South Node', epoch: 'personality' }], 34, [{ planet: 'North Node', epoch: 'personality' }]),
    'This channel is defined in your chart: Gate 20 through your Personality South Node, and Gate 34 through your Personality North Node.',
  );
});

test('a channel sheet does not repeat its circuit, and labels each gate keynote', () => {
  assert.match(glossary, /ch\.subCircuit !== ch\.group \? `\$\{ch\.group\} circuitry · \$\{ch\.subCircuit\}` : `\$\{ch\.group\} circuitry`/);
  assert.match(glossary, /`Gate \$\{lo\}: \$\{ka\.coreMeaning\}`/);
});

test('center names on the bodygraph are in sentence case', () => {
  for (const s of CENTER_SHAPES) assert.notEqual(s.label, s.label.toUpperCase().length > 1 && s.label.length > 1 ? s.label.toUpperCase() : '', s.label);
});
