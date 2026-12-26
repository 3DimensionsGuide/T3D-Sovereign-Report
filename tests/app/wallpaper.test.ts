import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { captureSize, WALLPAPER, WALLPAPER_CAPTURE, wallpaperLayout } from '../../mobile/src/lib/wallpaper';

test('the card has the same shape as the saved image', () => {
  assert.ok(Math.abs(WALLPAPER.width / WALLPAPER.height - WALLPAPER_CAPTURE.width / WALLPAPER_CAPTURE.height) < 0.001);
});

test('lock screen keeps the clock area clear and the Sigil fully visible', () => {
  const l = wallpaperLayout('lock');
  assert.ok(l.top >= WALLPAPER.height * 0.35, 'starts below the clock');
  assert.ok(l.top + l.sigilSize <= WALLPAPER.height, 'fits on the screen');
  assert.equal(l.opacity, 1);
});

test('home screen centres a dimmer Sigil', () => {
  const l = wallpaperLayout('home');
  assert.equal(l.top * 2 + l.sigilSize, WALLPAPER.height);
  assert.ok(l.opacity < 1 && l.opacity >= 0.4);
  assert.ok(l.sigilSize < wallpaperLayout('lock').sigilSize);
});

test('a saved picture comes out at the size asked for, on any screen', () => {
  for (const scale of [1, 2, 3]) {
    const s = captureSize(WALLPAPER_CAPTURE, scale);
    assert.ok(Math.abs(s.width * scale - 1179) < 1e-6 && Math.abs(s.height * scale - 2556) < 1e-6);
  }
});

test('a saved wallpaper is square and solid to its edges: the rounded frame is only in the preview', () => {
  const paper = readFileSync('mobile/src/components/SigilWallpaper.tsx', 'utf8');
  assert.doesNotMatch(paper, /borderRadius|borderWidth/);
  const share = readFileSync('mobile/src/app/share-card.tsx', 'utf8');
  assert.match(share, /<View ref=\{cardRef\} collapsable=\{false\} style=\{styles\.capture\}>/);
  assert.equal((share.match(/ref=\{cardRef\}/g) ?? []).length, 1);
});
