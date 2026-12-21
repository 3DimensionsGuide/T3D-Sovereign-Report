/**
 * Not-self feelings by Type, checked against the T3D knowledge base on Dec 21, 2026.
 * A Manifesting Generator can feel frustration, anger or both (Ra Uru Hu, Generator Signature lecture;
 * "Introduction to Human Design"). A pure Generator feels frustration.
 * The chart engine, the type content and the report must all agree.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TYPE_CONTENT, notSelfCue } from '../../src/lib/report/section3/hd-content';
import { normalizeNotSelf } from '../../src/lib/report/schema/normalize';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const engine = read('src/server/engines/human_design.ts');

function engineNotSelf(type: string): string {
  const block = engine.slice(engine.indexOf('const TYPE_NOT_SELF'));
  const m = block.match(new RegExp(`'${type}':\\s*'([^']+)'`));
  assert.ok(m, `engine has a not-self for ${type}`);
  return m![1]!;
}

test('Manifesting Generators and pure Generators have different not-self feelings', () => {
  assert.equal(TYPE_CONTENT['Manifesting Generator']!.notSelf, 'Frustration and anger');
  assert.equal(TYPE_CONTENT['Generator']!.notSelf, 'Frustration');
});

test('the report reads the engine wording the same way the type content does, for every Type', () => {
  for (const type of ['Manifestor', 'Generator', 'Manifesting Generator', 'Projector', 'Reflector']) {
    assert.equal(normalizeNotSelf(engineNotSelf(type), type), TYPE_CONTENT[type]!.notSelf, type);
    assert.equal(normalizeNotSelf('', type), TYPE_CONTENT[type]!.notSelf, `${type} fallback`);
  }
});

test('the cue offers either feeling', () => {
  assert.equal(notSelfCue('Frustration and anger'), 'frustration or anger');
  assert.equal(notSelfCue('Frustration'), 'frustration');
  assert.match(read('src/lib/app/transitCard.ts'), /If you notice \$\{notSelfCue\(typeContent\.notSelf\)\}/);
  assert.match(read('src/lib/app/triadToday.ts'), /If you notice \$\{notSelfCue\(typeContent\.notSelf\)\}/);
});

test('the glossary and the relationships page name the Manifesting Generator separately', () => {
  assert.match(read('src/lib/app/glossary.ts'), /frustration and anger for a Manifesting Generator/);
  assert.match(read('src/lib/report/section6/Pages36to39.tsx'), /'Frustration and anger': 'Your relational not-self pattern/);
});

test('the website type page agrees in number', () => {
  assert.match(read('src/app/human-design/[type]/page.tsx'), /notSelfPlural \? 'are' : 'is'/);
});
