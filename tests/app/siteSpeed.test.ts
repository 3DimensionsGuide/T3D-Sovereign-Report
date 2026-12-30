import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync, existsSync } from 'node:fs';

const read = (p: string) => readFileSync(p, 'utf8');

test('the background video is small and has a still-image fallback', () => {
  assert.ok(statSync('public/videos/3dimeback.mp4').size < 2_000_000, 'background video under 2 MB');
  assert.ok(existsSync('public/videos/3dimeback-poster.webp'));
  const src = read('src/components/VideoBackground.tsx');
  assert.match(src, /prefers-reduced-motion: reduce/);
  assert.match(src, /max-width: 767px/);
  assert.match(src, /saveData/);
});

test('the unused 3D compass and its libraries are gone', () => {
  assert.ok(!existsSync('src/components/SovereignCompassCanvas.tsx'));
  const pkg = read('package.json');
  assert.doesNotMatch(pkg, /splinetool/);
  assert.doesNotMatch(read('src/app/page.tsx'), /compassRef|useScroll|SovereignCompass/);
});

test('nothing of the intro video is fetched until somebody opens it', () => {
  const page = read('src/app/page.tsx');
  assert.match(page, /\{introOpened && \(\s*<video/);
  assert.match(page, /setIntroOpened\(true\);\s*if \(d && !d\.open\) d\.showModal\(\)/);
  assert.match(page, /preload="metadata"/);
});

test('the intro film has a lighter copy for phones, captions, and its credit', () => {
  const page = read('src/app/page.tsx');
  const phone = page.indexOf('/videos/t3d-intro-phone.mp4');
  assert.ok(phone > 0 && phone < page.indexOf('/videos/t3d-intro.mp4'), 'the phone copy is listed first');
  assert.match(page, /t3d-intro-phone\.mp4" type="video\/mp4" media="\(max-width: 767px\)"/);
  assert.match(page, /<track kind="captions" src="\/videos\/t3d-intro\.vtt" srcLang="en"/);
  assert.match(page, /by Eric Chadwick, Darmstadt Graphics Group GmbH/);
  assert.match(page, /creativecommons\.org\/licenses\/by\/4\.0/);
  assert.ok(read('public/videos/t3d-intro.vtt').startsWith('WEBVTT'));
  assert.ok(statSync('public/videos/t3d-intro-phone.mp4').size < 22_000_000, 'phone copy under 22 MB');
  assert.ok(statSync('public/videos/t3d-intro.mp4').size < 50_000_000, 'full copy under 50 MB');
  assert.ok(!existsSync('public/videos/launchvideo.mp4'), 'the old intro is gone');
});

test('the fonts come from this site, and every file they name is here', () => {
  const css = read('src/app/globals.css');
  const layout = read('src/app/layout.tsx');
  assert.doesNotMatch(css + layout, /fonts\.googleapis|fonts\.gstatic/);
  const files = [...css.matchAll(/url\('(\/fonts\/web\/[^']+)'\)/g)].map((m) => m[1]!);
  assert.equal(files.length, 9);
  for (const f of files) assert.ok(existsSync(`public${f}`), f);
  const early = [...layout.matchAll(/rel="preload" href="([^"]+)" as="font"/g)].map((m) => m[1]!);
  assert.equal(early.length, 2);
  for (const f of early) assert.ok(files.includes(f), `${f} is one the page uses`);
  assert.ok(existsSync('public/fonts/web/LICENSE.txt'));
});

test('the visitor counter is fetched after the page, and nothing counted meanwhile is lost', () => {
  const src = read('src/lib/analytics.ts');
  assert.match(src, /import type \{ PostHog \} from 'posthog-js'/);
  assert.doesNotMatch(src, /^import posthog/m);
  assert.match(src, /whenIdle\(\(\) => \{\s*import\('posthog-js'\)/);
  assert.match(src, /if \(!client\) \{ waiting\.push\(job\); return; \}/);
  assert.match(src, /for \(const job of waiting\.splice\(0\)\) send\(job\)/);
});

test('the seal is a small file', () => {
  assert.ok(statSync('public/logos/T3D_seal_translucent.webp').size < 700_000);
  assert.ok(!existsSync('public/logos/T3D_seal_translucent.png'));
});
