import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import {
  OTHER_PERSON_DETAILS,
  OTHER_PERSON_DETAILS_ABOUT,
  OTHER_PERSON_FORM,
} from '../../mobile/src/lib/privacyCopy';

const read = (p: string) => readFileSync(p, 'utf8');
const flat = (s: string) => s.replace(/\s+/g, ' ');

// ─── Delete my data clears everything on the phone ──────────────────────────

test('Delete my data clears every store that holds something about the person', () => {
  const screen = read('mobile/src/app/your-data.tsx');
  const body = screen.slice(screen.indexOf('async function deleteEverything'), screen.indexOf('function confirmDelete'));
  for (const call of [
    /clearSessionToken\(\)/,
    /useT3DStore\.getState\(\)\.reset\(\)/,
    /usePartnerStore\.getState\(\)\.clearPartner\(\)/,
    /usePracticeStore\.getState\(\)\.clearAll\(\)/,
    /useJourneyStore\.getState\(\)\.clearAll\(\)/,
    /useDayLogStore\.getState\(\)\.clearAll\(\)/,
    /useMeetTriadStore\.getState\(\)\.clearAll\(\)/,
    /useCoachStore\.getState\(\)\.replay\(\)/,
    /clearAllCached\(\)/,
    /clearReminder\(\)/,
  ]) {
    assert.match(body, call, `deleteEverything does not call ${call.source}`);
  }
});

test('the Meet your Triad store can forget its progress', () => {
  const store = read('mobile/src/store/useMeetTriadStore.ts');
  assert.match(store, /clearAll: \(\) => set\(\{ startedOn: null, done: \[\], premium: false \}\)/);
});

test('every persisted store on the phone is cleared by Delete my data', () => {
  // A new persisted store has to be added to deleteEverything, or deleting leaves it behind.
  const screen = read('mobile/src/app/your-data.tsx');
  const cleared: Record<string, RegExp> = {
    useCoachStore: /useCoachStore\.getState\(\)\.replay\(\)/,
    useDayLogStore: /useDayLogStore\.getState\(\)\.clearAll\(\)/,
    useJourneyStore: /useJourneyStore\.getState\(\)\.clearAll\(\)/,
    useMeetTriadStore: /useMeetTriadStore\.getState\(\)\.clearAll\(\)/,
    usePartnerStore: /usePartnerStore\.getState\(\)\.clearPartner\(\)/,
    usePracticeStore: /usePracticeStore\.getState\(\)\.clearAll\(\)/,
    useReminderStore: /clearReminder\(\)/,
    useT3DStore: /useT3DStore\.getState\(\)\.reset\(\)/,
  };
  const persisted = readdirStores().filter((f) => /persist\(/.test(read(`mobile/src/store/${f}`)));
  for (const file of persisted) {
    const name = file.replace(/\.ts$/, '');
    assert.ok(cleared[name], `${name} is saved on the phone but this test does not know how it is cleared`);
    assert.match(screen, cleared[name], `${name} is not cleared by Delete my data`);
  }
});

function readdirStores(): string[] {
  return readdirSync('mobile/src/store').filter((f) => f.endsWith('.ts'));
}

test('the delete warning names everything it clears from the phone', () => {
  const screen = flat(read('mobile/src/app/your-data.tsx'));
  assert.match(screen, /clears everything saved on this phone: your decision log, check-ins, daily answers, progress and the people you added/);
});

// ─── deleting cannot be undone by a screen signing in again ─────────────────

test('signing in again is blocked while deleting and after deleting', () => {
  const api = read('mobile/src/lib/api.ts');
  assert.match(api, /async function doSignIn\(\): Promise<boolean> \{\n\s+if \(deleting \|\| deleted\) return false;/);
});

test('the delete waits for a sign-in already on its way, and marks itself done only on success', () => {
  const api = read('mobile/src/lib/api.ts');
  const fn = api.slice(api.indexOf('export async function requestDeleteMyData'), api.indexOf('export function requestPractice'));
  assert.match(fn, /deleting = true;/);
  assert.match(fn, /if \(signingIn\) await signingIn;/);
  // Not through postApp: that would sign in through doSignIn, which is blocked while deleting.
  assert.doesNotMatch(fn, /postApp/);
  const success = fn.indexOf('if (!reply.success) throw');
  assert.ok(success > 0 && fn.indexOf('deleted = true;') > success, 'deleted is set before the server confirmed');
  assert.match(fn, /finally \{\n\s+deleting = false;/);
});

test('only asking for a chart again lifts the block', () => {
  const api = read('mobile/src/lib/api.ts');
  const fn = api.slice(api.indexOf('export async function requestChart'), api.indexOf('let response: Response;', api.indexOf('export async function requestChart')));
  assert.match(fn, /if \(!deleting\) deleted = false;/);
});

// ─── another person's details: the app says what the privacy policy says ────

test('the privacy policy still says what the app now says', () => {
  const policy = flat(read('src/app/privacy/page.tsx'));
  assert.match(policy, /These details are saved only on your phone/);
  assert.match(policy, /sent to our server each time we need to calculate the reading, used for that calculation, and then discarded/);
  assert.match(policy, /We do not save them in our database/);
});

test('every line about another person says saved on the phone, sent only to calculate, never stored', () => {
  for (const line of [OTHER_PERSON_DETAILS, OTHER_PERSON_FORM, OTHER_PERSON_DETAILS_ABOUT]) {
    assert.match(line, /saved on this phone/);
    assert.match(line, /go to our server only to calculate each reading/);
    assert.match(line, /discarded/);
    assert.match(line, /We never store them\.$/);
  }
});

test('the old promise that nothing reaches the server is gone', () => {
  for (const file of [
    'mobile/src/components/practice/Tribe.tsx',
    'mobile/src/components/practice/Together.tsx',
    'mobile/src/app/your-data.tsx',
  ]) {
    const s = flat(read(file));
    assert.doesNotMatch(s, /Nothing about them is saved/, file);
    assert.doesNotMatch(s, /kept on this phone only/, file);
    assert.doesNotMatch(s, /the other person you decide with\. We never receive these/, file);
  }
  assert.match(read('mobile/src/components/practice/Tribe.tsx'), /\{OTHER_PERSON_DETAILS\}/);
  assert.match(read('mobile/src/components/practice/Together.tsx'), /\{OTHER_PERSON_FORM\}/);
  assert.match(read('mobile/src/app/your-data.tsx'), /OTHER_PERSON_DETAILS_ABOUT,/);
});
