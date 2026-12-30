import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = (p: string) => readFileSync(p, 'utf8');
const css = read('src/app/globals.css');
const home = read('src/app/page.tsx');

test('the calculator form is not boxed into a fixed height that can cut off its button', () => {
  assert.doesNotMatch(css, /\.calc-grid \{[^}]*height: 84vh/);
  assert.doesNotMatch(css, /\.calc-section \{[^}]*height: 150vh/);
  const panel = home.slice(home.indexOf('LEFT — Calculator panel'), home.indexOf('<CalculatorForm />'));
  assert.doesNotMatch(panel, /overflow: 'auto'/);
  assert.match(home, /className="calc-panel[ "]/);
});

test('the main action has one name everywhere it appears', () => {
  const files = ['src/app/page.tsx', 'src/components/navigation/Nav.tsx', 'src/components/home/TriadStory.tsx',
    'src/app/how-we-calculate/page.tsx', 'src/app/tropical-vs-sidereal/page.tsx', 'src/app/human-design/[type]/page.tsx',
    'src/components/calculator/CalculatorForm.tsx'];
  for (const f of files) {
    const s = read(f);
    assert.doesNotMatch(s, /CALCULATE FREE|BEGIN CALCULATION|CALCULATE YOUR CHART|FIND YOUR TYPE FREE|MY PROFILE — FREE/, f);
    assert.match(s, /CALCULATE MY PROFILE/, f);
  }
});

test('the free chart pages are offered in the hero, by the calculator and at the end of the page', () => {
  assert.match(home, /get your chart pages as a free PDF/);
  assert.match(home, /we can email you your free chart pages/);
  assert.match(home, /className="closing-band"/);
  assert.match(home, /\/report-pages\/sample-pages\.webp/);
  assert.ok(existsSync('public/report-pages/sample-pages.webp'));
});

test('the orbit loop appears once, as a halo behind the hero seal, not fixed behind every page', () => {
  assert.doesNotMatch(read('src/app/layout.tsx'), /VideoBackground/);
  assert.match(read('src/components/home/HeroStage.tsx'), /<VideoBackground \/>/);
  const vb = read('src/components/VideoBackground.tsx');
  assert.doesNotMatch(vb, /position: 'fixed'/);
  assert.match(vb, /className="hero-orbit"/);
  assert.match(css, /\.hero-orbit \{[^}]*mask-image: radial-gradient/);
});

test('the calculator owns its section; the intro video opens from the hero link instead', () => {
  const section = home.slice(home.indexOf('id="calculator"'), home.indexOf('<WhatsInside />'));
  assert.doesNotMatch(section, /<video/);
  assert.match(home, /<dialog id="intro"/);
  assert.match(home, /href="#intro" className="hero-intro-link" onClick=\{openIntro\}/);
  assert.match(home, /showModal\(\)/);
  // one heading in the calculator's header: the form's own step questions carry the rest
  assert.doesNotMatch(section, /Discover your profile/);
});

test('each pricing card shows real pages from its report, and the cards line up', () => {
  const pricing = read('src/app/pricing/page.tsx');
  assert.match(pricing, /src=\{`\/report-pages\/tier-\$\{display\.slug\}\.webp`\}/);
  for (const slug of ['base-report', 'advanced-sovereign-report', 'sovereign-report']) {
    assert.ok(existsSync(`public/report-pages/tier-${slug}.webp`), slug);
  }
  assert.match(pricing, /alignItems: 'stretch'/);
  assert.match(pricing, /position: 'absolute',\s*top: -15,/);
});

test('the reports frame motif is carried onto the site cards, as decoration that never takes clicks', () => {
  assert.match(css, /\.t3d-framed::before \{[^}]*pointer-events: none/);
  assert.match(css, /\.t3d-framed::after \{[^}]*pointer-events: none/);
  assert.match(read('src/app/pricing/page.tsx'), /className="t3d-card t3d-framed"/);
  assert.match(read('src/components/home/Origins.tsx'), /className="origins__card t3d-framed"/);
  assert.match(home, /className="calc-panel t3d-framed"/);
});

test('the two pinned sections are short enough that the calculator comes sooner', () => {
  const story = read('src/components/home/TriadStory.tsx');
  const m = /height: isMobile \? '(\d+)svh' : '(\d+)vh'/.exec(story)!;
  assert.ok(Number(m[1]) <= 240 && Number(m[2]) <= 240, 'three-lens story at most 240vh');
  const track = /\.inside-track \{ height: (\d+)vh/.exec(css)!;
  assert.ok(Number(track[1]) <= 200, 'report carousel at most 200vh');
});

test('polish: phone headline centred, small labels a size up, Stoplight scene clear, nav marks the right section', () => {
  assert.match(css, /\.hero-h1 \{ font-size: clamp\(34px, 9\.6vw, 50px\); text-align: center; \}/);
  assert.match(css, /\.t3d-label \{[^}]*font-size: 13px/);
  const story = read('src/components/home/TriadStory.tsx');
  assert.equal((story.match(/className="story-layer" style=\{\{ opacity: active === \d \? 1 : 0, \.\.\.layer\(\d\) \}\}/g) ?? []).length, 3, 'one scene at a time');
  const nav = read('src/components/navigation/Nav.tsx');
  assert.match(nav, /'framework', 'system', 'origins', 'calculator', 'inside', 'faq'/);
  assert.doesNotMatch(nav, /id === 'calculator' && section === 'inside'/);
});
