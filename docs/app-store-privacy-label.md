# App Store privacy label: answers to enter in App Store Connect

Prepared Oct 2026 for T3D version 1.0 (free app, no in-app purchases yet).
Checked against the app's code and Apple's definitions on Dec 29, 2026 (commit 79cb0c5).
Apple's category names change over time. Check each answer against the live
questionnaire when you fill it in, and have the lawyer review it with the privacy policy.

## "Do you or your third-party partners collect data from this app?"
Yes.

## Data types collected

| Apple category | What | Linked to the person? | Used for tracking? | Purpose |
|---|---|---|---|---|
| Contact Info: Name | first, middle and last name (numerology uses the full name) | Yes | No | App Functionality |
| Contact Info: Email Address | optional: given only if they choose to keep their chart, or ask for T3D insights | Yes | No | App Functionality, and Developer's Advertising or Marketing (the optional insights emails) |
| Other Data Types | birth date, birth time, birth place (typed by the person, not device location) | Yes | No | App Functionality |
| Identifiers: User ID | the record number our server gives their chart, so the app can load it (never shown to anyone) | Yes | No | App Functionality |
| Usage Data: Product Interaction | which screens are opened, and a few moments such as "invite sent" or "backup made", as anonymous daily counts (a name and a number, no person or device attached) | No | No | Analytics |
| Diagnostics: Crash Data | crash and error reports with personal details removed (Sentry) | No | No | App Functionality |

Not collected in version 1.0: precise or coarse device location, contacts, photos,
device identifiers (IDFA or device ID), user content (decisions, check-ins and notes never leave the phone), purchases, health data. Screen counts (Round 2 #15) are
listed above as Product Interaction, not linked to the person. Crash reports (Sentry) are
listed above as Crash Data. No performance data is collected (tracing is off), and the
crash reporter's record of each app opening is switched off too (`enableAutoSessionTracking: false`, Dec 29, 2026). Update this
table again when the subscription (#6) is added, before submitting that build.

## Not settled yet
- **Invite links.** The policy has a new section on them (Dec 29, 2026). Ask the lawyer to check it.
- **IP address.** Used for request limits and kept up to an hour (Upstash); hosting logs hold it too. Ask the lawyer
  whether it needs its own line here.

## The privacy file inside the app
`mobile/app.json` (`ios.privacyManifests`) says the same as the table above, in Apple's own code words (added Dec 29, 2026).
A test, `tests/app/storeBuild.test.ts`, fails if one is changed without the other. The second list there
(`NSPrivacyAccessedAPITypes`) covers what the packages in the app use on the phone. Copy new reasons from a package's own
`PrivacyInfo.xcprivacy` when one is added.

## "Do you use data for tracking?"
No. Nothing is shared with advertisers or data brokers, and no tracking SDKs are in the app.

## Server-side processors (explain to the lawyer, may not appear on the label)
Vercel (hosting), Sentry (crash reports, personal details removed before sending), Neon (database), Upstash (short-lived request counters, keyed by IP),
GeoNames (birth city and country lookup), Anthropic (report writing for the website
reports: calculated placements only, no name or birth date), Stripe (website payments only),
Resend (email).

## Privacy policy URL
https://www.3dimensions.guide/privacy

## Account deletion
The app has no accounts, but it saves a record on the server. Apple expects in-app
deletion when data is saved this way. "Delete my data" is on My Chart > About & your data.

## Age rating
13+ by our own rule. Answer the age rating questionnaire honestly: astrology content
is "infrequent/mild" at most; there is no user-generated content, no web access beyond
the privacy link, no gambling, and no medical claims. Expect 4+ or 9+. Check the
result, and make sure the minimum age in the policy (13) matches.

## Review notes to give Apple
See "T3D App Store text and reviewer notes" (https://claude.ai/artifact/By58KSYmakdsfJnhH8SgD2). It replaces the older note
that stood here.
