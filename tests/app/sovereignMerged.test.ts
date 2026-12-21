/**
 * The bound Sovereign Report (Dec 20, 2026): one continuous PDF instead of a zip of the Base and Advanced Reports.
 * Book One, the "Book Two · Beneath" bridge (Tyler's option B), Book Two, the back matter, and the Closing Letter
 * with its new opening paragraph (option 2). Footer "T3D Sovereign Report"; cover "The T3D Sovereign Report".
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const read = (p: string) => readFileSync(p, 'utf8');
const gen = read('src/lib/report/completeSovereignReportGenerator.ts');

test('the Sovereign Report is one PDF, not a zip', () => {
  assert.doesNotMatch(gen, /JSZip|application\/zip/);
  assert.match(gen, /contentType: 'application\/pdf'/);
  assert.match(gen, /filename:\s+`T3D-Sovereign-Report-\$\{safeName\}\.pdf`/);
});

test('pages run Book One, bridge, Book Two, back matter, then the Closing Letter, all in the Sovereign edition', () => {
  const tree = gen.slice(gen.indexOf('EditionContext.Provider'));
  const order = ['body[0]', 'ContentsPage', '...body.slice(1)', 'BookTwoBridge', '...bookTwo', '...backMatter', 'closingLetter'].map((t) => tree.indexOf(t));
  assert.ok(order.every((i) => i >= 0), String(order));
  assert.deepEqual([...order].sort((a, b) => a - b), order);
  assert.match(gen, /EditionContext\.Provider,\s*\{ value: 'sovereign' \}/);
});

test('the bridge page carries the chosen copy', () => {
  const bridge = read('src/lib/report/sovereign/BookTwoBridge.tsx');
  assert.match(bridge, />Book Two</);
  assert.match(bridge, />Beneath</);
  assert.match(bridge, /The first book named your three lenses\. This one opens them up\./);
  assert.match(bridge, /Nothing here overrules what you have already read\. It goes deeper into it\./);
});

test('the Closing Letter opens with the both-books paragraph only in the Sovereign edition', () => {
  const letter = read('src/lib/report/section7/Page44ClosingLetter.tsx');
  assert.match(letter, /\{sovereign && \(\s*<Text style=\{S\.para\}>\s*You have now read both books/);
});

test('no page hard-codes a standalone report name where the bound edition would print it', () => {
  const walk = (d: string): string[] => readdirSync(d).flatMap((n) => {
    const p = join(d, n);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.tsx') ? [p] : [];
  });
  for (const f of walk('src/lib/report')) {
    const s = read(f);
    assert.doesNotMatch(s, />(The Base Report|T3D Base Report|T3D Advanced Sovereign Report|The T3D Base Report)</, f);
  }
  assert.match(read('src/lib/report/shared/edition.tsx'), /SOVEREIGN_FOOTER = 'T3D Sovereign Report'/);
  assert.match(read('src/lib/report/section1/Page1Cover.tsx'), /sovereign="The T3D Sovereign Report"/);
});

test('the pricing card no longer promises two files', () => {
  assert.match(read('src/lib/products/catalog.ts'), /One continuous guide: both books bound in a single PDF/);
});

test('the bound edition opens with a linked contents page right after the cover', () => {
  const tree = gen.slice(gen.indexOf('EditionContext.Provider'));
  assert.ok(tree.indexOf('body[0]') < tree.indexOf('ContentsPage') && tree.indexOf('ContentsPage') < tree.indexOf('...body.slice(1)'));
  const contents = read('src/lib/report/sovereign/ContentsPage.tsx');
  assert.match(contents, /<Link src=\{`#\$\{SECTION\[e\.key\]\.id\}`\}/);
  assert.match(contents, /What&rsquo;s Inside/);
});

test('every section start is a link target and a PDF bookmark', () => {
  const pages = [
    'section1/Page2Note.tsx', 'section2/Page5Dashboard.tsx', 'section3/Page10VehicleDivider.tsx', 'section4/Page18RoadDivider.tsx',
    'section5/Page26StoplightDivider.tsx', 'section6/Page34SOSDivider.tsx', 'section7/Page40NavigationCard.tsx', 'section7/Pages41to42.tsx',
    'section7/Page43DataNotes.tsx', 'section7/Page44ClosingLetter.tsx', 'advanced/vehicle/Page01Divider.tsx', 'advanced/road/Page01Divider.tsx',
    'advanced/stoplight/Page01Divider.tsx', 'advanced/synthesis/Page01Divider.tsx', 'sovereign/BookTwoBridge.tsx',
  ];
  for (const p of pages) assert.match(read(`src/lib/report/${p}`), /id=\{SECTION\.\w+\.id\} bookmark=\{SECTION\.\w+\.bookmark\}/, p);
});

test('reading pages refer to sections by name, never by a fixed page number', () => {
  const walk = (d: string): string[] => readdirSync(d).flatMap((n) => {
    const p = join(d, n);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.tsx') ? [p] : [];
  });
  for (const f of walk('src/lib/report')) {
    // Only printed text: drop comment lines before checking.
    const printed = read(f).split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*|\{\/\*)/.test(l)).join('\n');
    assert.doesNotMatch(printed, /\b[Pp]ages? \d+/, f);
  }
});
