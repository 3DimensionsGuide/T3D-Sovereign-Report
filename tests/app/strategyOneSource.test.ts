import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { strategyFor } from '../../src/lib/app/strategy';
import { TYPE_CONTENT } from '../../src/lib/report/section3/hd-content';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');

/** What the chart calculator stores for each Type (src/server/engines/human_design.ts, TYPE_STRATEGY). */
const ENGINE_WORDING: Record<string, string> = {
  'Manifestor': 'Inform before you initiate',
  'Generator': 'Wait to respond',
  'Manifesting Generator': 'Wait to respond, then inform',
  'Projector': 'Wait for the invitation',
  'Reflector': 'Wait a lunar cycle',
};

test('every Type reads its Strategy from the report wording, not the calculator wording', () => {
  for (const [type, engine] of Object.entries(ENGINE_WORDING)) {
    const shown = strategyFor(type, engine);
    assert.equal(shown, TYPE_CONTENT[type]!.strategy, type);
    assert.notEqual(shown, engine, `${type} still shows the calculator wording`);
  }
});

test('a Manifesting Generator sees the founder-approved Strategy', () => {
  assert.equal(strategyFor('Manifesting Generator', 'Wait to respond, then inform'), 'To Respond — then initiate');
});

test('an unknown Type keeps whatever the chart stored, or nothing', () => {
  assert.equal(strategyFor('Unknown', 'stored text'), 'stored text');
  assert.equal(strategyFor(null), null);
});

test('the calculator wording in the engine list matches what the engine actually stores', () => {
  const engine = read('src/server/engines/human_design.ts');
  for (const [type, wording] of Object.entries(ENGINE_WORDING)) {
    assert.ok(engine.includes(`'${type}':`) && engine.includes(`'${wording}'`), `${type}: ${wording}`);
  }
});

test('Today, the new-chart reply and My Chart all ask strategyFor', () => {
  assert.match(read('src/app/api/app/today/route.ts'), /strategy: strategyFor\(results\?\.humanDesign\?\.type, results\?\.humanDesign\?\.strategy\)/);
  assert.match(read('src/app/api/calculate-t3d/route.ts'), /const strategy = strategyFor\(humanDesignResults\.type, humanDesignResults\.strategy\);/);
  assert.match(read('src/server/engines/chartData.ts'), /strategy: strategyFor\(humanDesign\.type, humanDesign\.strategy\)/);
  assert.match(read('mobile/src/app/(tabs)/chart.tsx'), /value: drawing\.data\?\.humanDesign\.strategy \?\? hd\.strategy/);
});

test('no app route passes the stored Strategy straight through', () => {
  for (const dir of readdirSync(new URL('../../src/app/api/app/', import.meta.url))) {
    const src = read(`src/app/api/app/${dir}/route.ts`);
    assert.doesNotMatch(src, /strategy: results\?\.humanDesign\?\.strategy\b/, dir);
  }
});
