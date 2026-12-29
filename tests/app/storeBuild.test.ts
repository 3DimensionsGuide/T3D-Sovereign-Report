import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p: string) => readFileSync(p, 'utf8');
const ios = JSON.parse(read('mobile/app.json')).expo.ios;
const eas = JSON.parse(read('mobile/eas.json'));

/** The answers sheet's names, in the words Apple's privacy file uses. */
const TYPES: Record<string, string> = {
  'Contact Info: Name': 'Name',
  'Contact Info: Email Address': 'EmailAddress',
  'Other Data Types': 'OtherDataTypes',
  'Identifiers: User ID': 'UserID',
  'Usage Data: Product Interaction': 'ProductInteraction',
  'Diagnostics: Crash Data': 'CrashData',
};
const PURPOSES: [RegExp, string][] = [
  [/App Functionality/, 'AppFunctionality'],
  [/Developer's Advertising/, 'DeveloperAdvertising'],
  [/Analytics/, 'Analytics'],
];

test('the privacy file in the app says the same as the App Store answers sheet', () => {
  const rows = read('docs/app-store-privacy-label.md')
    .split('\n')
    .filter((l) => l.startsWith('| ') && !l.startsWith('| Apple category'))
    .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
  const sheet = rows.map(([name, , linked, tracking, purpose]) => {
    assert.ok(TYPES[name], `"${name}" needs Apple's code word here`);
    return {
      NSPrivacyCollectedDataType: `NSPrivacyCollectedDataType${TYPES[name]}`,
      NSPrivacyCollectedDataTypeLinked: linked === 'Yes',
      NSPrivacyCollectedDataTypeTracking: tracking === 'Yes',
      NSPrivacyCollectedDataTypePurposes: PURPOSES.filter(([re]) => re.test(purpose)).map(
        ([, p]) => `NSPrivacyCollectedDataTypePurpose${p}`,
      ),
    };
  });
  assert.equal(sheet.length, 6);
  assert.deepEqual(ios.privacyManifests.NSPrivacyCollectedDataTypes, sheet);
  assert.equal(ios.privacyManifests.NSPrivacyTracking, false);
});

test('saving a shared card to Photos has the sentence iPhone needs', () => {
  assert.match(ios.infoPlist.NSPhotoLibraryAddUsageDescription, /Save Image/);
});

test('a store build sends crash reports, counts its own build numbers and holds no secret', () => {
  const { production } = eas.build;
  assert.equal(eas.cli.appVersionSource, 'remote');
  assert.equal(production.autoIncrement, true);
  assert.match(production.env.EXPO_PUBLIC_SENTRY_DSN, /^https:\/\/[0-9a-f]{32}@o\d+\.ingest(\.\w+)?\.sentry\.io\/\d+$/);
  // Without this or a Sentry token, the build stops at the upload step.
  assert.equal(production.env.SENTRY_DISABLE_AUTO_UPLOAD, 'true');
  assert.deepEqual(Object.keys(production.env).sort(), ['EXPO_PUBLIC_SENTRY_DSN', 'SENTRY_DISABLE_AUTO_UPLOAD']);
});
