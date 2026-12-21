/**
 * Readings → Vehicle, group A (Dec 21, 2026): Type on its own line under the bodygraph, saved readings keyed on a
 * content version, curly quotes in every reading block, labels that keep names capitalized, lining numerals in
 * the italic, and chevrons that point down/up for cards that open in place.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');

test('the bodygraph card gives Type the full width', () => {
  const s = read('mobile/src/components/readings/VehicleSnapshot.tsx');
  assert.match(s, /<Text style=\{styles\.v\}>\{rows\[0\]!\[1\]\}<\/Text>/);
  assert.match(s, /rows\.slice\(1\)\.map/);
});

test('every saved reading is keyed on the content version', () => {
  assert.match(read('mobile/src/lib/useCachedLoad.ts'), /export const READING_CONTENT_VERSION = \d+;/);
  for (const [f, k] of [['useVehicle', 'vehicle'], ['useStoplight', 'stoplight'], ['useNumerology', 'numerology'], ['useChartData', 'chartdata']]) {
    assert.match(read(`mobile/src/lib/${f}.ts`), new RegExp(`${k}\\|v\\$\\{READING_CONTENT_VERSION\\}\\|`), f);
  }
});

test('reading blocks curl their quotes and keep names in labels', () => {
  const b = read('mobile/src/components/ReadingBlocks.tsx');
  assert.match(b, /\{curlyQuotes\(t\)\}/);
  assert.match(b, /curlyQuotes\(open \? subtitle : closedSummary\(subtitle\)\)/);
  assert.match(b, /text === text\.toUpperCase\(\) \? capFirst\(text\.toLowerCase\(\)\) : text/);
  assert.match(read('mobile/src/components/readings/VehicleReading.tsx'), /label=\{`Your bridge gate: Gate \$\{h\.gate\}, \$\{h\.ichingName\}`\}/);
});

test('italic text uses lining numerals', () => {
  assert.match(read('mobile/src/components/ReadingBlocks.tsx'), /lead: \{ fontFamily: fonts\.displayItalic, fontVariant: \['lining-nums'\]/);
  assert.match(read('mobile/src/theme/tokens.ts'), /PlayfairDisplay_400Regular_Italic',\s*\/\/[^\n]*\n\s*fontVariant: \['lining-nums'\]/);
});

test('a card that opens in place points down when closed and up when open', () => {
  assert.match(read('mobile/src/components/Chevron.tsx'), /rotate: `\$\{90 \+ turn\.value \* 180\}deg`/);
});
