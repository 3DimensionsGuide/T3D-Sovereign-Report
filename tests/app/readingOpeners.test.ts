/**
 * Readings openers (Dec 26, 2026): one cast-glass picture, one name and one line for each lens.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { ALL_CHANNEL_PAIRS } from '../../mobile/src/charts/bodygraph';
import { CENTER_SHAPES, CURVED_CHANNELS, GATE_ANCHORS } from '../../mobile/src/charts/bodygraphLayout';
import {
  channelPath, glassPoint, LIFE_PATH_NAME, lifePathLabel, LIGHT_ORDER, LIT_CENTER, OPENER_H, OPENER_W, openerLayout, SIGN_LINE, titleSize, TYPE_LINE,
} from '../../mobile/src/lib/opener';
import { TYPE_CONTENT } from '../../src/lib/report/section3/hd-content';
import { LIFE_PATH_CONTENT } from '../../src/lib/report/section4/road-content';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const art = read('mobile/src/components/OpenerArt.tsx');
const opener = read('mobile/src/components/ReadingOpener.tsx');
const screen = read('mobile/src/app/(tabs)/readings.tsx');

test('every Type, Life Path and Sun sign has its words', () => {
  assert.equal(Object.keys(TYPE_LINE).length, 5);
  assert.equal(Object.keys(SIGN_LINE).length, 12);
  assert.deepEqual(
    Object.fromEntries(Object.values(LIFE_PATH_CONTENT).map((c) => [c.number, c.name])),
    LIFE_PATH_NAME,
    'the names match the reading',
  );
  // The Emotional wait: neither line may send a person straight into action.
  assert.equal(TYPE_LINE['Manifesting Generator'], "Respond first. Move once it's clear.");
  assert.equal(TYPE_LINE.Manifestor, 'Get clear. Inform. Then move.');
  for (const line of [...Object.values(TYPE_LINE), ...Object.values(SIGN_LINE)]) assert.match(line, /^[A-Z].*\.$/);
});

test('every picture the app asks for is there, and every number, sign and center has one', () => {
  const files = [...art.matchAll(/openers\/([\w-]+)\.webp/g)].map((m) => m[1]!);
  for (const f of files) assert.ok(existsSync(new URL(`../../mobile/assets/images/openers/${f}.webp`, import.meta.url)), f);
  for (const n of Object.keys(LIFE_PATH_NAME)) assert.ok(files.includes(`n${n}`), n);
  for (const s of Object.keys(SIGN_LINE)) assert.ok(files.includes(s.toLowerCase()), s);
  for (const c of CENTER_SHAPES) assert.ok(files.includes(`lit-${c.id}`), c.id);
});

test('each lit center covers its own shape in the glass, and all nine take a turn', () => {
  assert.deepEqual([...LIGHT_ORDER].sort(), CENTER_SHAPES.map((c) => c.id).sort());
  for (const c of CENTER_SHAPES) {
    const [x, y, w, h] = LIT_CENTER[c.id]!;
    for (const p of c.polygon) {
      const [px, py] = glassPoint(p);
      assert.ok(px > x && px < x + w && py > y && py < y + h, c.id);
    }
    assert.ok(x >= 0 && y >= 0 && x + w <= OPENER_W && y + h <= OPENER_H, c.id);
  }
});

test('all 36 channels can be drawn, and gate order does not matter', () => {
  for (const [a, b] of ALL_CHANNEL_PAIRS) {
    const d = channelPath([a, b], GATE_ANCHORS, CURVED_CHANNELS);
    assert.match(d, /^M [\d.]+ [\d.]+ [LQ] /, `${a}-${b}`);
    assert.equal(d, channelPath([b, a], GATE_ANCHORS, CURVED_CHANNELS));
  }
  assert.match(channelPath([34, 20], GATE_ANCHORS, CURVED_CHANNELS), / Q /, '20-34 bends round the G Center');
});

test('the name is as large as fits, and smaller on a short phone', () => {
  assert.equal(titleSize('Libra', 345), 72);
  assert.equal(titleSize('The Seeker', 345), 60);
  assert.equal(titleSize('Manifesting Generator', 345), 46);
  assert.equal(titleSize('Libra', 327, true), 46);
  const se = openerLayout(375, 667);
  assert.ok(se.short && se.textTop + se.textRoom + 16 + 52 < 667 - 49, 'the switch shows above the tab bar');
  assert.equal(openerLayout(393, 852).short, false);
});

test('the Life Path label never disagrees with the number in the glass', () => {
  assert.equal(lifePathLabel(7, '34/7'), 'Life Path 34/7');
  assert.equal(lifePathLabel(7, null), 'Life Path 7');
  assert.equal(lifePathLabel(11, '20/2'), 'Life Path 11');
  assert.equal(lifePathLabel(11, '29/11'), 'Life Path 29/11');
});

test('reading text still comes from the site: the Life Path line is the first sentence of the person\'s own reading', () => {
  assert.match(opener, /firstSentence\(road\.content\.plain\)\[0\]/);
  const lib = read('mobile/src/lib/opener.ts');
  for (const c of Object.values(LIFE_PATH_CONTENT)) assert.ok(!lib.includes(c.plain.slice(0, 24)), c.name);
});

test('a tap answers at once: the pictures only fade, and the long text follows', () => {
  assert.match(screen, /const reading = useDeferredValue\(lens\);/);
  assert.match(screen, /<ReadingBody lens=\{reading\}/);
  assert.match(screen, /const ReadingBody = memo\(/);
  assert.doesNotMatch(art, /useAnimatedProps/);
  assert.match(art, /useReduceMotion/);
  assert.match(art, /accessibilityElementsHidden/);
});

test('readings are open pages: rows with a hairline, a soft panel only for what is active now', () => {
  const b = read('mobile/src/components/ReadingBlocks.tsx');
  assert.match(b, /card: \{ borderBottomWidth: StyleSheet\.hairlineWidth, borderBottomColor: T\.edge \}/);
  assert.equal((b.match(/now && styles\.cardNow/g) ?? []).length, 2);
  for (const f of ['RoadPath', 'StoplightCompare', 'TimeLordBar', 'VehicleSnapshot']) {
    assert.doesNotMatch(read(`mobile/src/components/readings/${f}.tsx`), /borderWidth: 1,/, f);
  }
});

test('two parts of a screen asking for the same reading share one request', () => {
  const l = read('mobile/src/lib/useCachedLoad.ts');
  assert.match(l, /await fetchOnce\(key, fetcherRef\.current\)/);
  assert.match(l, /onSaved<T>\(key/);
});

test('the pinned chips light with the heading being read, and a tapped chip lands its heading below the bar', () => {
  const b = read('mobile/src/components/ReadingBlocks.tsx');
  assert.match(b, /t <= PINNED_SECTIONS_HEIGHT \+ READING_LINE/);
  assert.match(b, /\(top - scrollerTop\) - PINNED_SECTIONS_HEIGHT - 16;/);
  assert.match(b, /setCurrentId\(id\);\s+holdUntil\.current = Date\.now\(\) \+ 900;/);
  // The first chip starts clear of the 20 point fade, and the strip above runs to the screen edges.
  assert.match(b, /pinnedRow: \{ gap: space\.sm, paddingLeft: 20,/);
  assert.match(b, /contentsStrip: \{ marginHorizontal: -space\.lg \}/);
  assert.match(b, /height: PINNED_SECTIONS_HEIGHT \+ top, paddingTop: top/);
});

test('the Manifesting Generator reading says the same thing as its opener', () => {
  const plain = TYPE_CONTENT['Manifesting Generator']!.plain;
  assert.ok(plain.endsWith(TYPE_LINE['Manifesting Generator']!), plain);
});
