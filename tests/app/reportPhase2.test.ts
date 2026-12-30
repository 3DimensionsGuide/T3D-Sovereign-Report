/**
 * Report phase 2 (approved Dec 20, 2026): hero charts on dark plates set into the ivory page, and section
 * openers with each lens's own piece of glass (December 30, 2026; before that, its shape in fine line), and the reader's own answer for that lens.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p: string) => readFileSync(p, 'utf8');

test('the plate and the glass scenes live in the shared page components', () => {
  const pc = read('src/lib/report/shared/PageComponents.tsx');
  assert.match(pc, /export function ChartPlate/);
  assert.match(pc, /const ART = \{/);
});

test('the free sample draws all three hero charts on dark plates, light-on-dark', () => {
  const s = read('src/lib/sample/SampleChartPages.tsx');
  assert.match(s, /<ChartPlate padding=\{16\}><BodygraphDiagram model=\{model\} theme="dark" \/><\/ChartPlate>/);
  assert.match(s, /<Wheel model=\{wheel\} theme="dark" size=\{330\} \/>/);
  assert.equal((s.match(/<ChartPlate/g) ?? []).length, 3);
});

test('the Advanced Bodygraph page uses the same plate', () => {
  assert.match(read('src/lib/report/advanced/vehicle/Page02Bodygraph.tsx'), /<ChartPlate padding=\{12\}><BodygraphDrawing data=\{data\} width=\{\d+\} gates \/><\/ChartPlate>/);
});

test('each Base section opener has its own light, its shape, and the reader\'s own answer', () => {
  const openers: [string, string, RegExp][] = [
    ['src/lib/report/section3/Page10VehicleDivider.tsx', 'vehicle', /Your Vehicle/],
    ['src/lib/report/section4/Page18RoadDivider.tsx', 'road', /Your Road/],
    ['src/lib/report/section5/Page26StoplightDivider.tsx', 'stoplight', /Your Stoplight/],
  ];
  for (const [file, lens, yours] of openers) {
    const s = read(file);
    assert.match(s, new RegExp(`<TechnicalLines variant="dark" art="${lens}" />`), file);
    assert.match(s, yours, file);
    assert.doesNotMatch(s, /<Text style=\{S\.question\}>\s*"/, `${file}: curly quotes`);
  }
});

test('the cover carries the glass Triad and a name sized to fit', () => {
  const s = read('src/lib/report/section1/Page1Cover.tsx');
  assert.match(s, /art="cover"/);
  assert.match(s, /fontSize: coverNameSize\(data\.firstName\)/);
});

test('the Advanced report\'s openers follow the same grammar, and the Integration opener carries the Triad', () => {
  const lensOpeners: [string, string, RegExp][] = [
    ['src/lib/report/advanced/vehicle/Page01Divider.tsx', 'vehicle', /Your Vehicle/],
    ['src/lib/report/advanced/road/Page01Divider.tsx', 'road', /Your Road/],
    ['src/lib/report/advanced/stoplight/Page01Divider.tsx', 'stoplight', /Your Stoplight/],
  ];
  for (const [file, lens, yours] of lensOpeners) {
    const s = read(file);
    assert.match(s, new RegExp(`<TechnicalLines variant="dark" art="${lens}" />`), file);
    assert.match(s, yours, file);
    assert.doesNotMatch(s, /<Text style=\{S\.pagesNote\}>/, file);
  }
  const integration = read('src/lib/report/advanced/synthesis/Page01Divider.tsx');
  assert.match(integration, /art="triad"/);
});

test('the Base report\'s Pinnacles page sets its road map on the same dark plate as the free sample', () => {
  const s = read('src/lib/report/section4/Page22Pinnacles.tsx');
  assert.match(s, /<ChartPlate padding=\{14\}>/);
  assert.match(s, /backgroundColor: '#12261B'/, 'the current Pinnacle is lit in emerald on the plate');
});
