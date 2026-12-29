import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ACTIONS } from '../../src/lib/app/events';
import { INVITE_LINK_SECONDS } from '../../src/server/inviteLinks';

const read = (p: string) => readFileSync(p, 'utf8');
const policy = read('src/app/privacy/page.tsx').replace(/\s+/g, ' ');
const invite = read('src/app/api/app/invite/route.ts');

test('the policy says the daily counts cover moments as well as screens', () => {
  assert.ok(ACTIONS.length > 0);
  assert.match(policy, /holds only the name of a screen or a moment and a number/);
  assert.doesNotMatch(policy, /holds only the screen name/);
});

test('the policy describes what an invite link shows, and for how long', () => {
  assert.match(policy, new RegExp(`link that works for ${INVITE_LINK_SECONDS / 86_400} days`));
  // What the first page behind the link sends. A new field here has to be added to the policy too.
  const preview = invite.slice(invite.indexOf("body.action === 'preview'"), invite.indexOf('---- together'));
  assert.deepEqual([...preview.matchAll(/^ {12}(\w+): /gm)].map((m) => m[1]), ['firstName', 'type', 'lifePath', 'sunSign']);
  assert.match(policy, /your Type, Life Path and Sun sign, and your first name if you chose to show it/);
  assert.match(policy, /your Authority and some of your Centers, gates and planet connections/);
  assert.match(policy, /never show them your birth date, birth time or birth place/);
});
