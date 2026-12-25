import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p: string) => readFileSync(p, 'utf8');

test('Challenge badges are grey, the current one gold, as on the life road', () => {
  const road = read('mobile/src/components/readings/NumerologyReading.tsx');
  assert.match(road, /badgeColor=\{c\.current \? colors\.gold : colors\.parchmentMuted\}/);
  const blocks = read('mobile/src/components/ReadingBlocks.tsx');
  assert.equal((blocks.match(/borderColor: badgeColor \?\? accent/g) ?? []).length, 2, 'both card layouts use the badge colour');
});

test('the pinned chip row fades out at both ends instead of cutting chips at a hard edge', () => {
  const blocks = read('mobile/src/components/ReadingBlocks.tsx');
  assert.match(blocks, /<EdgeFade color=\{T\.surface\} side="left" \/>/);
  assert.match(blocks, /<EdgeFade color=\{T\.surface\} side="right" width=\{28\} \/>/);
  assert.match(read('mobile/src/components/BarFade.tsx'), /export function EdgeFade/);
});

test('outer planet cards name the sign; the house stays on the line under', () => {
  const s = read('src/lib/app/stoplightReading.ts');
  assert.doesNotMatch(s, /in the \$\{ordinal\(house\)\} house/);
  assert.equal((s.match(/placement: `\$\{name\} in \$\{pos\.sign\}`/g) ?? []).length, 2);
});

test('Today says "not a decision" at the lamp and in How to use, and not three more times', () => {
  const signal = read('src/lib/app/signal.ts');
  assert.match(signal, /completes your Channel \$\{shownChannel\(c\.channel\)\}: a spark worth noticing\./);
  const triad = read('src/lib/app/triadToday.ts');
  assert.doesNotMatch(triad, /not about the decision/);
  assert.match(triad, /If only urgency is pushing, that is pressure, not your Authority\./);
  // How to use keeps it.
  assert.match(triad, /The decision itself comes from how your Authority responds\./);
  assert.match(read('src/app/api/app/today/route.ts'), /const REMINDER = 'Planetary transits are weather, not commands\.';/);
});
