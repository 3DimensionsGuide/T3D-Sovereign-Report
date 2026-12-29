import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SUBSCRIPTIONS_OPEN } from '../../mobile/src/lib/premium';

const read = (p: string) => readFileSync(p, 'utf8');
const flat = (s: string) => s.replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const page = flat(read('src/app/support/page.tsx'));

/**
 * The support page sends people to buttons by name. Each name is checked against the app, so renaming a button there
 * fails here instead of leaving someone looking for a button that is gone.
 */
test('every button the support page names is really in the app', () => {
  const inApp: [string, string][] = [
    ['My Chart', 'app/(tabs)/_layout.tsx'],
    ['Birth details, reminder and settings', 'app/(tabs)/chart.tsx'],
    ['Edit birth details', 'app/(tabs)/chart.tsx'],
    ['About & your data', 'components/BirthDataCard.tsx'],
    ['Daily reminder', 'components/ReminderCard.tsx'],
    ['Back up my data', 'components/BackupCard.tsx'],
    ['Restore from a backup', 'components/BackupCard.tsx'],
    ['Delete my data', 'app/your-data.tsx'],
  ];
  for (const [label, file] of inApp) {
    assert.ok(read(`mobile/src/${file}`).includes(label), `${label} is in ${file}`);
    assert.ok(page.includes(`<strong>${label}</strong>`), `${label} is on the support page`);
  }
});

test('the page only says the app is free while it is', () => {
  assert.equal(/Every feature in the current version of the app is free/.test(page), !SUBSCRIPTIONS_OPEN);
});

test('it gives both addresses and works without JavaScript', () => {
  assert.match(page, /mailto:\$\{SUPPORT_EMAIL\}/);
  assert.match(page, /mailto:\$\{PRIVACY_EMAIL\}/);
  assert.match(page, /<details/);
  assert.doesNotMatch(page, /'use client'/);
});
