/**
 * The calm look (Dec 26, 2026): one solid ivory button is the thing to press (gold until Dec 28); anything chosen is a soft
 * white fill with bold text; cards are surfaces, not outlined boxes; the tab bar floats and pages scroll clear of it.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { TAB_BAR, tabBarBottom, tabBarRoom } from '../../mobile/src/lib/tabBar';
import { contrastRatio, type Rgb } from '../../mobile/src/lib/glass';
import { colors, themes } from '../../mobile/src/theme/tokens';

const ROOT = 'mobile/src';
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8');
const files = (dir: string): string[] => readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? files(`${dir}/${e.name}`) : e.name.endsWith('.tsx') ? [`${dir}/${e.name}`] : []);
const ALL = [...files('app'), ...files('components')].filter((f) => !f.includes('ShareCard'));

test('the main button is ivory in one place only, and gold is never a button', () => {
  assert.equal(colors.action, '#F5F5F3');
  assert.match(read('components/GoldButton.tsx'), /main: \{ backgroundColor: colors\.action \}/);
  assert.deepEqual(ALL.filter((f) => /colors\.action/.test(read(f))), ['components/GoldButton.tsx']);
  // The thin rods of the glass Triad are gold because the object is.
  // Three small data marks fill with gold and cannot be pressed: the Sun dot in a legend, the "now" line on a time bar and today's dot on the Timeline.
  const marks = ['components/BodygraphChip.tsx', 'components/TimeSpine.tsx', 'app/(tabs)/timeline.tsx', 'components/GlassTriad.tsx'];
  assert.deepEqual(ALL.filter((f) => /backgroundColor: colors\.gold/.test(read(f)) && !marks.includes(f)), []);
  for (const f of ALL) assert.doesNotMatch(read(f), /variant=\{[^}]*'gold'|variant="gold"/, f);
});

test('links, arrows and outlines are never gold', () => {
  for (const f of ALL) {
    for (const line of read(f).split('\n')) {
      if (/(link|chevron|chev|showMore|readMore|jump|learn|pick|back)\w*: \{/i.test(line)) assert.doesNotMatch(line, /colors\.gold/, `${f}: ${line.trim()}`);
      if (/borderColor: colors\.gold/.test(line)) assert.match(f + line, /TriadMap|bumpNow|nodeFirst/, `${f}: ${line.trim()}`);
    }
  }
});

test('anything chosen is the same soft white, and never by colour alone: the label goes bold', () => {
  assert.match(read('components/Segmented.tsx'), /pill: \{[^}]*backgroundColor: colors\.picked \}/);
  assert.match(read('components/Segmented.tsx'), /labelSelected: \{ fontFamily: fonts\.bodyBold/);
  assert.match(read('components/ReadingBlocks.tsx'), /pinnedChipOn: \{ backgroundColor: colors\.picked \}/);
  assert.match(read('components/ReadingBlocks.tsx'), /pinnedChipTextOn: \{ fontFamily: fonts\.bodyBold \}/);
  assert.match(read('components/GlassTabBar.tsx'), /labelOn: \{ fontFamily: fonts\.bodyBold/);
  for (const t of Object.values(themes)) assert.equal(t.wash, colors.picked);
});

test('cards have no outline; the boxes you type in keep theirs', () => {
  for (const f of ALL) {
    const card = /\n {2}(card|panel|sheet): \{[\s\S]*?\n? *\},?\n/.exec(read(f))?.[0] ?? '';
    assert.doesNotMatch(card, /borderWidth: 1,|borderColor: (T\.edge|colors\.hairline)/, f);
  }
  assert.match(read('components/Field.tsx'), /input: \{[\s\S]*?borderWidth: 1/);
});

test('ivory text stays AAA on the chosen fill, on every surface', () => {
  const rgb = (h: string): Rgb => ({ r: parseInt(h.slice(1, 3), 16), g: parseInt(h.slice(3, 5), 16), b: parseInt(h.slice(5, 7), 16) });
  const alpha = Number(/,([\d.]+)\)$/.exec(colors.picked)![1]);
  for (const [name, t] of Object.entries(themes)) {
    for (const under of [rgb(t.surface), rgb(t.raised)]) {
      const mix = (k: number, w: number) => w * alpha + k * (1 - alpha);
      const seen = { r: mix(under.r, 245), g: mix(under.g, 245), b: mix(under.b, 243) };
      assert.ok(contrastRatio({ r: 245, g: 245, b: 243 }, seen) >= 7, name);
    }
  }
});

test('the floating bar clears the home indicator and Android buttons, and every tab page scrolls clear of the bar', () => {
  assert.equal(tabBarBottom(34, true), 22);
  assert.equal(tabBarBottom(0, true), 12);
  assert.equal(tabBarBottom(48, false), 60);
  for (const inset of [0, 34]) assert.ok(tabBarRoom(inset, true) >= tabBarBottom(inset, true) + TAB_BAR.height + 24);
  assert.match(read('components/Screen.tsx'), /paddingBottom: inTabs \? tabBarRoom\(/);
  assert.match(read('app/(tabs)/_layout.tsx'), /<GlassTabBar \{\.\.\.props\} \/>/);
});

test('the bar speaks as tabs, still sends the tab press, and only uses Apple glass after checking for it', () => {
  const bar = read('components/GlassTabBar.tsx');
  assert.match(bar, /accessibilityRole="tablist"/);
  assert.match(bar, /accessibilityState=\{\{ selected: focused \}\}/);
  assert.match(bar, /emit\(\{ type: 'tabPress'/);
  assert.match(bar, /isGlassEffectAPIAvailable\(\)/);
  assert.match(bar, /styles\.drawn/);
});

test('the fade under a pinned bar hangs from its bottom edge, so it can never land on the chips', () => {
  const fade = read('components/BarFade.tsx');
  assert.match(fade, /bottom: -height/);
  assert.doesNotMatch(fade, /fade: \{[^}]*top:/);
});
