import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { openingParagraphs } from '../../mobile/src/lib/copyText';
import { focusSentence, centerFocusInfo } from '../../mobile/src/lib/bodygraphFocus';
import { hangingStubs } from '../../mobile/src/lib/glassBody';
import type { BodygraphData } from '../../mobile/src/charts/chartTypes';

const read = (p: string) => readFileSync(p, 'utf8');
const ROOT = 'mobile/src/';
const files = (readdirSync(ROOT, { recursive: true }) as string[]).filter((f) => /\.tsx$/.test(f) && !/ShareCard|SigilWallpaper/.test(f));

test('the serif is only for large type: 24 points and up, apart from the T3D emblem', () => {
  const small: string[] = [];
  for (const f of files) {
    for (const m of read(ROOT + f).matchAll(/(\w+): (\{[^{}]*fonts\.(?:display|displayItalic|voice)\b[^{}]*\})/g)) {
      const size = /fontSize: (\d+)/.exec(m[2]!);
      if (size && Number(size[1]) < 24) small.push(`${f.split('/').pop()} ${m[1]}`);
    }
  }
  assert.deepEqual(small.sort(), ['TriadMap.tsx centreText', 'TriadPortrait.tsx centre', 'TriadPortrait.tsx coreText']);
});

test('an opened card starts on its first sentence, and no words are lost', () => {
  const text = 'Gut first. Then move. It works. Every time.';
  assert.deepEqual(openingParagraphs(text), { lead: 'Gut first.', paragraphs: ['Then move. It works.', 'Every time.'] });
  assert.deepEqual(openingParagraphs('One line only.'), { lead: 'One line only.', paragraphs: [] });
  const long = `${'A very long first sentence that goes on '.repeat(6)}and ends.`;
  assert.deepEqual(openingParagraphs(long), { lead: null, paragraphs: [long] });
});

test('each reading pulls out one line, and small labels are grey', () => {
  for (const f of ['VehicleReading', 'NumerologyReading', 'StoplightReading']) {
    assert.equal((read(`${ROOT}components/readings/${f}.tsx`).match(/<Block pull /g) ?? []).length, 1, f);
  }
  const blocks = read(`${ROOT}components/ReadingBlocks.tsx`);
  assert.doesNotMatch(blocks, /LENS_TEXT/);
  assert.match(blocks, /blockLabel: \{[^}]*color: colors\.parchmentMuted/);
});

test('a Center says "the Sacral", and even a short dashed line clears the outline', () => {
  const g = (gate: number, center: string) => ({ gate, line: 1, epoch: 'design' as const, planet: 'sun', center });
  const hd: BodygraphData = {
    type: 'Generator', authority: 'Sacral', profile: '6/2', strategy: '', notSelf: '', incarnationCross: '',
    definedCenters: ['sacral', 'root'], undefinedCenters: [],
    channels: [{ gates: [3, 60], name: 'Mutation', fromCenter: 'root', toCenter: 'sacral', activatedBy: 'both' }],
    gates: [g(3, 'sacral'), g(60, 'root'), g(59, 'sacral')],
  };
  assert.match(focusSentence(centerFocusInfo(hd, 'root')), /^It is joined to the Sacral by one channel/);
  const d = hangingStubs(hd, 'sacral')[0]!.d.match(/[\d.]+/g)!.map(Number);
  assert.ok(Math.hypot(d[2]! - d[0]!, d[3]! - d[1]!) > 20);
});
