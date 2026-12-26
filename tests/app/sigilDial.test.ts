/** The engraved Sigil: how light falls on it, that it stays the person's own chart, and how My Chart opens on it. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { SIGIL_CENTER, RING_RADIUS, type Point } from '../../mobile/src/lib/sigil';
import { DIAL_REACH, DIAL_VIEWBOX, gemFacets, litEdges, shade } from '../../mobile/src/lib/sigilMetal';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const diamond: Point[] = [{ x: 100, y: 80 }, { x: 120, y: 100 }, { x: 100, y: 120 }, { x: 80, y: 100 }];

test('each side catches light by its direction, and its highlight is on the side facing the lamp', () => {
  const edges = litEdges(diamond);
  assert.equal(edges.length, 4);
  for (const e of edges) {
    assert.ok(e.shine >= 0 && e.shine <= 1);
    // The lamp is above and to the left, so a highlight never moves down and to the right.
    const toLamp = (e.litFrom.x - e.from.x) * -0.54 + (e.litFrom.y - e.from.y) * -0.84;
    assert.ok(toLamp >= 0);
  }
  const flat = litEdges([{ x: 0, y: 0 }, { x: 10, y: 0 }])[0]!;
  const upright = litEdges([{ x: 0, y: 0 }, { x: 0, y: 10 }])[0]!;
  assert.ok(flat.shine > upright.shine, 'a level wire under a high lamp shines more than an upright one');
});

test('the gem has four faces that meet in the middle, one brightest', () => {
  const f = gemFacets(diamond);
  assert.equal(f.length, 4);
  assert.ok(f.every((x) => x.points[0]!.x === SIGIL_CENTER && x.points[0]!.y === SIGIL_CENTER));
  assert.equal(new Set(f.map((x) => x.light)).size, 4);
  assert.equal(shade('#F6B443', 1), '#f6b443');
  assert.equal(shade('#804020', 0.5), '#402010');
});

test('the dial picture holds the ring the planets sit on', () => {
  assert.ok(existsSync('mobile/assets/images/sigil/sigil-dial.webp'));
  assert.ok(DIAL_REACH > RING_RADIUS + 9);
  const [x, y, w, h] = DIAL_VIEWBOX.split(' ').map(Number) as [number, number, number, number];
  assert.ok(Math.abs(x + w / 2 - SIGIL_CENTER) < 1e-9 && Math.abs(y + h / 2 - SIGIL_CENTER) < 1e-9);
});

test('the drawing still comes only from sigilGeometry, with no purple, and is still in share images', () => {
  const s = read('mobile/src/components/Sigil.tsx');
  assert.match(s, /const g = sigilGeometry\(chart, birthTimeKnown\);/);
  assert.doesNotMatch(s, /amethyst|purple|#2E1A47|#1F1235/i);
  assert.match(s, /animate && !reduce/);
  for (const f of ['SigilShareCard', 'SigilWallpaper']) assert.doesNotMatch(read(`mobile/src/components/${f}.tsx`), /<Sigil [^>]*animate/);
});

test('My Chart opens on the Sigil, then the name, the switch and the Triad portrait, and draws the Sigil once', () => {
  const c = read('mobile/src/app/(tabs)/chart.tsx');
  const at = (n: string) => { const i = c.indexOf(n); assert.ok(i > 0, n); return i; };
  const order = [at('<Sigil '), at('{fullName}'), at('<Segmented '), at('<TriadPortrait '), at('<TriadCard')];
  assert.deepEqual([...order].sort((a, b) => a - b), order);
  assert.equal((c.match(/<Sigil /g) ?? []).length, 1);
  assert.match(c, /label="Wallpaper"/);
});
