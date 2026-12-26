/**
 * The admin recompute route keeps its secret and the customer's email out of the address: POST only,
 * the secret in an Authorization header checked in constant time, the lead in the JSON body.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkAdminSecret } from '../../src/server/adminAuth';

const url = 'https://www.3dimensions.guide/api/admin/recompute-human-design';
const req = (headers: Record<string, string> = {}, query = '') => new Request(url + query, { method: 'POST', headers });

test('the right Bearer secret passes', () => {
  assert.deepEqual(checkAdminSecret(req({ authorization: 'Bearer s3cret-value' }), 's3cret-value'), { ok: true });
  assert.deepEqual(checkAdminSecret(req({ authorization: 'bearer  s3cret-value ' }), 's3cret-value'), { ok: true });
});

test('a wrong, missing or differently sized secret is refused with 401', () => {
  for (const h of [{}, { authorization: 'Bearer nope' }, { authorization: 's3cret-value' }, { authorization: 'Bearer s3cret-value-and-more' }]) {
    const r = checkAdminSecret(req(h), 's3cret-value');
    assert.equal(r.ok, false);
    if (!r.ok) assert.equal(r.status, 401);
  }
});

test('a secret in the address is never accepted', () => {
  const r = checkAdminSecret(req({}, '?secret=s3cret-value'), 's3cret-value');
  assert.equal(r.ok, false);
});

test('an unset secret answers 500 and lets nothing through', () => {
  const r = checkAdminSecret(req({ authorization: 'Bearer anything' }), undefined);
  assert.equal(r.ok, false);
  if (!r.ok) assert.equal(r.status, 500);
});

test('the check is constant time and the route reads nothing from the address', () => {
  assert.match(readFileSync('src/server/adminAuth.ts', 'utf8'), /timingSafeEqual\(a, b\)/);
  const route = readFileSync('src/app/api/admin/recompute-human-design/route.ts', 'utf8');
  assert.doesNotMatch(route, /searchParams/);
  assert.match(route, /export async function POST\(request: Request\)/);
  assert.match(route, /checkAdminSecret\(request, process\.env\.ADMIN_RECOMPUTE_SECRET\)/);
  assert.match(route, /status: 405, headers: \{ Allow: 'POST' \}/);
  // The GET answer takes no request at all, so it cannot read or echo anything.
  assert.match(route, /export async function GET\(\): Promise<NextResponse>/);
});
