/** City suggestions for the one-field birth place step (Dec 27, 2026). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
process.env.DATABASE_URL ??= 'postgres://nobody:none@127.0.0.1:1/none';
process.env.GEONAMES_USERNAME = 'test';

const load = () => import('../../src/server/geocoding');
const row = (name: string, adminName1: string, countryName: string, lat: string, lng: string, zone: string | undefined) => ({
  name, adminName1, countryName, lat, lng, timezone: { timeZoneId: zone },
});
const HARBOR = [
  row('Harbor City', 'California', 'United States', '33.79', '-118.30', 'America/Los_Angeles'),
  row('Harbor City', 'California', 'United States', '33.80', '-118.31', 'America/Los_Angeles'),
  row('Nowhere', 'X', 'United States', '1', '1', undefined),
  row('Singapore', 'Singapore', 'Singapore', '1.29', '103.85', 'Asia/Singapore'),
];

test('what was typed splits at the comma: the town, then what narrows it', async () => {
  const { splitPlaceQuery } = await load();
  assert.deepEqual(splitPlaceQuery('  Harbor   City, California , USA'), { name: 'Harbor City', rest: 'California USA' });
  assert.deepEqual(splitPlaceQuery('S\u00e3o Paulo'), { name: 'S\u00e3o Paulo', rest: '' });
});

test('suggestions are whole, never repeat, and keep city, region and country apart', async () => {
  const { toSuggestions } = await load();
  const got = toSuggestions(HARBOR);
  assert.deepEqual(got.map((g) => g.label), ['Harbor City, California, United States', 'Singapore, Singapore']);
  assert.deepEqual([got[0]!.city, got[0]!.region, got[0]!.country, got[0]!.timezone], ['Harbor City', 'California', 'United States', 'America/Los_Angeles']);
  assert.equal(got[1]!.region, null);
});

test('it looks for names that start with the letters, then anywhere, and never guesses when the service is down', async () => {
  const { searchPlaces } = await load();
  const asked: URLSearchParams[] = [];
  const real = globalThis.fetch;
  let reply: unknown[] = [];
  globalThis.fetch = (async (url: string) => {
    asked.push(new URL(url).searchParams);
    return { json: async () => reply.shift() };
  }) as unknown as typeof fetch;
  try {
    reply = [{ geonames: HARBOR }];
    assert.deepEqual((await searchPlaces('Harbor City, Cal')).map((p) => p.label), ['Harbor City, California, United States']);
    assert.equal(asked[0]!.get('name_startsWith'), 'Harbor City');
    assert.equal(asked[0]!.get('q'), null, 'the state is matched here, so half a word is enough');
    assert.equal(asked[0]!.get('orderby'), 'population');
    await searchPlaces('harbor city, cal');
    assert.equal(asked.length, 1, 'the same letters are asked once');
    reply = [{ geonames: [] }, { geonames: HARBOR }];
    assert.equal((await searchPlaces('City Harbor')).length, 2);
    assert.equal(asked[2]!.get('name_startsWith'), null);
    reply = [{ status: { message: 'limit' } }];
    await assert.rejects(searchPlaces('Lagos'), /PLACE_LOOKUP_UNAVAILABLE/);
    assert.deepEqual(await searchPlaces('L'), []);
  } finally {
    globalThis.fetch = real;
  }
});

test('the offset is the one in force on the birth date', async () => {
  const { utcOffsetLabel } = await import('../../src/lib/app/utcOffset');
  assert.equal(utcOffsetLabel('America/Los_Angeles', '1990-01-15'), 'UTC\u22128');
  assert.equal(utcOffsetLabel('America/Los_Angeles', '1990-07-15'), 'UTC\u22127');
  assert.equal(utcOffsetLabel('Asia/Kolkata', '1990-07-15'), 'UTC+5:30');
});

test('the route is limited on its own and saves nothing', () => {
  const r = readFileSync('src/app/api/app/place-search/route.ts', 'utf8');
  assert.match(r, /limitRequest\(request, 'placeSearch'\)/);
  assert.doesNotMatch(r, /@\/server\/db/);
});

test('the first look also says which degree the Sun was in, so its stone lands in the right place', async () => {
  const { buildBirthPreview } = await import('../../src/lib/app/preview');
  assert.equal(buildBirthPreview(7, 342.7)?.sun.degree, 12);
  assert.equal(buildBirthPreview(7, 342.7)?.sun.sign, 'Pisces');
});

test('the town that was typed comes first, even when it is small and others are known by that name too', async () => {
  const { rankPlaces, matchesRest } = await load();
  const at = (name: string, toponymName: string, adminName1 = '', countryName = 'United States', adminCode1 = '', countryCode = 'US') =>
    ({ ...row(name, adminName1, countryName, '1', '1', 'UTC'), toponymName, adminCode1, countryCode });
  // Seen on the live site: Harbor City, California was pushed off the list by larger towns.
  const harbor = [at('Anacortes', 'Anacortes', 'Washington'), at('Egg Harbor City', 'Egg Harbor City', 'New Jersey'), at('Harbor City', 'Harbor City', 'California', 'United States', 'CA')];
  assert.equal(rankPlaces(harbor, 'Harbor City')[0]!.toponymName, 'Harbor City');
  assert.equal(rankPlaces(harbor, 'harbor ci')[0]!.toponymName, 'Harbor City');
  const fresh = [at('New York Van Java', 'Jakarta'), at('New Delhi', 'New Delhi'), at('New York', 'New York City')];
  assert.deepEqual(rankPlaces(fresh, 'New').map((g) => g.name), ['New Delhi', 'New York', 'New York Van Java']);
  assert.equal(rankPlaces(fresh, 'New York')[0]!.name, 'New York');
  assert.equal(rankPlaces([at('Saint Louis Park', 'Saint Louis Park'), at('St. Louis', 'St. Louis')], 'st louis')[0]!.name, 'St. Louis');
  assert.equal(rankPlaces([at('Bombay', 'Mumbai', 'Maharashtra', 'India'), at('Bombay', 'Bombay', 'New York')], 'Bombay')[0]!.countryName, 'India', 'an old name still finds its city');
  const california = harbor[2]!;
  for (const typed of ['', 'Cal', 'CA', 'california usa', 'U.S.A.', 'united']) assert.ok(matchesRest(california, typed), typed);
  assert.ok(!matchesRest(california, 'Maine'));
  assert.ok(matchesRest(at('S\u00e3o Paulo', 'S\u00e3o Paulo', 'S\u00e3o Paulo', 'Brazil'), 'sao'));
});

test('towns that only share an old name, or no longer exist, stay off the list when there is a real match', async () => {
  const { rankPlaces } = await load();
  const at = (name: string, population: number, fcode = 'PPL') => ({ ...row(name, '', 'United States', '1', '1', 'UTC'), toponymName: name, population, fcode });
  const names = (rows: ReturnType<typeof at>[], typed: string) => rankPlaces(rows, typed).map((g) => g.name);
  assert.deepEqual(names([at('Anacortes', 16_000), at('Harbor City (historical)', 0), at('Harbor City Old', 0, 'PPLH'), at('Harbor City', 0)], 'Harbor City'), ['Harbor City']);
  assert.deepEqual(names([at('Mumbai', 12_000_000), at('Bombay', 500)], 'Bombay'), ['Bombay', 'Mumbai']);
  assert.deepEqual(names([at('Anacortes', 16_000)], 'Ship Harbor'), ['Anacortes'], 'with no other match it is still offered');
});
