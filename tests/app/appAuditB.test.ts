import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../../mobile/src/', import.meta.url).pathname;
const read = (p: string) => readFileSync(join(root, p), 'utf8');

function files(dir: string): string[] {
  return readdirSync(join(root, dir)).flatMap((name) => {
    const rel = join(dir, name);
    if (statSync(join(root, rel)).isDirectory()) return files(rel);
    return rel.endsWith('.tsx') ? [rel] : [];
  });
}
// Share cards and wallpapers are drawn on fixed canvases with their own type.
const screens = files('.').filter((f) => !/ShareCard|Wallpaper|share-card/.test(f));

test('the app uses two typefaces: the line under a title is DM Sans, and nothing is Cormorant', () => {
  const tokens = read('theme/tokens.ts');
  assert.match(tokens, /export const guidance = \{\n {2}fontFamily: 'DMSans_400Regular'/);
  for (const f of screens) assert.doesNotMatch(read(f), /Cormorant/, f);
});

test('small labels share one style and are never tracked out in bold caps', () => {
  assert.match(read('theme/tokens.ts'), /export const labelStyle = \{/);
  for (const f of screens) {
    const s = read(f);
    // The old eyebrow: bold 12pt with wide letter-spacing, on anything but a button.
    const old = [...s.matchAll(/^\s*(\w+): \{ fontFamily: fonts\.bodyBold, fontSize: 12, letterSpacing: (?:1\.6|2|3)/gm)]
      .map((m) => m[1]).filter((k) => !/Text$/.test(k!));
    assert.deepEqual(old, [], `${f} still has tracked bold labels: ${old.join(', ')}`);
    // The welcome screen's tracked-out "The 3 Dimensions" is the wordmark, not a label.
    if (f !== 'app/welcome.tsx') assert.doesNotMatch(s, /textTransform: 'uppercase'/, f);
  }
});

test('no label is written in capitals', () => {
  for (const f of screens) {
    const caps = [...read(f).matchAll(/<Text style=\{\[?styles\.(?:eyebrow|cardEyebrow|label|closerLabel|stepsLabel|yoursLabel|status)[^>]*>([A-Z][A-Z ’'?·:]{4,})<\/Text>/g)].map((m) => m[1]);
    assert.deepEqual(caps, [], `${f}: ${caps.join(' | ')}`);
  }
});

test('page titles are 32 and card titles 20; nothing in between at 34 or 22', () => {
  for (const f of screens) {
    const s = read(f);
    assert.doesNotMatch(s, /\b(?:title|name): \{ fontFamily: fonts\.display, fontVariant: \['lining-nums'\], fontSize: 34/, f);
    assert.doesNotMatch(s, /\b(?:title|cardTitle|label|system): \{ fontFamily: fonts\.display, fontVariant: \['lining-nums'\], fontSize: 22/, f);
  }
});

test('timing says Go, Slow and Pause, in one green and one light red', () => {
  const lens = read('components/Lens.tsx');
  assert.match(lens, /export const TIMING_LABEL[^]*flow: 'Go',\s*friction: 'Pause',\s*caution: 'Slow'/);
  assert.match(lens, /SIGNAL_COLOR[^]*flow: '#5BD08F'/);
  assert.doesNotMatch(lens, /#4FD1B5/, 'the old teal is a third green');
  for (const f of ['app/(tabs)/timeline.tsx', 'app/(tabs)/today.tsx', 'components/DayDetail.tsx', 'components/TimeSpine.tsx', 'components/SignalRibbon.tsx', 'components/TodaySignal.tsx', 'components/PlanetSheet.tsx']) {
    assert.doesNotMatch(read(f), /SIGNAL_LABEL\[/, `${f} is about timing, so it uses TIMING_LABEL`);
  }
});

test('Timeline headings are ivory and each event icon takes its lens color', () => {
  const t = read('app/(tabs)/timeline.tsx');
  assert.match(t, /panelLabel: \{[^}]*color: colors\.parchment/);
  assert.match(t, /KIND_COLOR[^]*gate: LENS_TEXT\.vehicle/);
  assert.doesNotMatch(t, /<LensLabel lens="road">The road ahead/, 'the Road symbol is not decoration');
  assert.doesNotMatch(read('app/(tabs)/practice.tsx'), /<LensLabel lens="vehicle">Put it to work/);
  for (const f of ['components/VehicleToday.tsx', 'components/MoonToday.tsx']) {
    assert.doesNotMatch(read(f), /headText: \{[^}]*color: colors\.(?:vehicle|stoplight)/, `${f} heading is ivory`);
  }
});

test('one disclaimer per tab: the Timeline cards no longer repeat it', () => {
  assert.doesNotMatch(read('components/VehicleToday.tsx'), /Gates are conditions, not decisions/);
  assert.doesNotMatch(read('components/MoonToday.tsx'), /The Moon is weather, not a command/);
});

test('no card in the app has a colored side stripe', () => {
  const all = readdirSync('mobile/src', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.tsx'));
  assert.ok(all.length > 80);
  for (const f of all) {
    const code = read(f);
    assert.doesNotMatch(code, /AccentView/, f);
    // The one line kept is Timeline's road, which joins the dated days. A 1 point rule between columns is not a stripe.
    if (f.endsWith('timeline.tsx')) assert.equal((code.match(/borderLeftWidth/g) ?? []).length, 1, f);
    else assert.doesNotMatch(code, /border(Left|Right|Start|End)Width: [2-9]/, f);
  }
});
