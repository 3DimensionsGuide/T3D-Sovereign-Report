import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { contrastRatio, type Rgb } from '../../mobile/src/lib/glass';
import { colors } from '../../mobile/src/theme/tokens';

const src = (p: string) => readFileSync(new URL(`../../mobile/src/${p}`, import.meta.url), 'utf8');
const field = src('components/Field.tsx');

const hex = (h: string): Rgb => ({
  r: parseInt(h.slice(1, 3), 16),
  g: parseInt(h.slice(3, 5), 16),
  b: parseInt(h.slice(5, 7), 16),
});

/** A token may be a flat hex or a parchment tint; a tint is composited onto the background first. */
const onBackground = (token: string, background: string): Rgb => {
  const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/.exec(token);
  if (!m) return hex(token);
  const a = m[4] ? parseFloat(m[4]) : 1;
  const b = hex(background);
  return {
    r: Math.round(Number(m[1]) * a + b.r * (1 - a)),
    g: Math.round(Number(m[2]) * a + b.g * (1 - a)),
    b: Math.round(Number(m[3]) * a + b.b * (1 - a)),
  };
};

/**
 * A `why` renders as its own line under the input. Sighted people read it without asking;
 * before this it was reachable by a screen reader only by swiping past the field you were
 * already standing on, which is where nobody looks for the reason they are being asked.
 */
test('a field that explains why it is asked says so to a screen reader too', () => {
  assert.match(field, /accessibilityHint=\{why\}/);
  assert.match(field, /accessibilityLabel=\{label\}/);
});

test('the colours onboarding puts on its background are all AAA', () => {
  // 7:1, the floor this project holds itself to, rather than the 4.5:1 of AA.
  for (const background of [colors.obsidian, colors.charcoal]) {
    for (const [name, token] of Object.entries({
      parchment: colors.parchment,
      parchmentMuted: colors.parchmentMuted,
      gold: colors.gold,
      danger: colors.danger,
    })) {
      const ratio = contrastRatio(onBackground(token, background), hex(background));
      assert.ok(ratio >= 7, `${name} on ${background} is ${ratio.toFixed(2)}:1`);
    }
  }
});

