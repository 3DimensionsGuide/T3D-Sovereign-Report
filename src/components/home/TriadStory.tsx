'use client';

/**
 * TriadStory — the scroll-driven "one trip, three lenses" section.
 *
 * Desktop: a tall section with a pinned stage. Scroll progress (0–1) moves
 * through three scenes: Vehicle (amber), Road (emerald), Stoplight (crimson).
 * Scene 1 lights a glass Bodygraph Center by Center.
 * Scene 2 lays a trail of light along a night road, and four Pinnacles switch on beside it.
 * Scene 3 moves a planet round a zodiac wheel to a natal point, while the lamp goes from Pause to Slow to Go.
 * The drawings are in StoryGlass.tsx and use the app's own pictures.
 * Phones: the same pinned scroll story, stacked (drawing above, words below) and sized to the screen height.
 * Reduce Motion: the same content as static stacked scenes, with every drawing fully built.
 * Only transform, opacity and SVG paint (stroke and fill) are animated; nothing that moves layout.
 */

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bodygraph, RoadDrawing, SHEET_H, SHEET_W, SignalDrawing } from './StoryGlass';

type Scene = {
  key: 'vehicle' | 'road' | 'stoplight';
  label: string;
  system: string;
  headline: string;
  /** What the system is, in plain words. Carried over from the framework cards this section replaced. */
  what: string;
  /** What T3D does with it. */
  body: string;
  /** One line on what it is for. These three read as a set at the end of the section. */
  payoff: string;
  /** The lens colour, for the drawing and the progress marks. */
  color: string;
  /** A lighter tint of the same colour, for text. Reaches 7:1 on the page ground; the
      graphic colours do not, and small text in them was failing AAA. */
  textColor: string;
};

const SCENES: readonly Scene[] = [
  {
    key: 'vehicle',
    label: 'The Vehicle',
    system: 'Human Design',
    headline: 'Start with the machine you drive.',
    what: 'A map of how your energy is built, worked out from where the Sun, Moon and planets stood at your birth and again about three months before it.',
    body: 'T3D reads your Type, Strategy and Authority, plus your defined centers: the precision machinery beneath every decision.',
    payoff: 'tells you how you decide.',
    color: 'var(--amber)',
    textColor: 'var(--amber)',
  },
  {
    key: 'road',
    label: 'The Road',
    system: 'Numerology',
    headline: 'Then read the road ahead.',
    what: 'The Pythagorean system, which turns your birth date and full name into numbers: Life Path, Destiny, Soul Urge, and the Pinnacles and Challenges of each life stage.',
    body: 'T3D shows the stretch of road you are on now, and the Personal Day you are living today.',
    payoff: 'tells you which chapter you are in.',
    color: 'var(--emerald)',
    textColor: 'var(--road-text)',
  },
  {
    key: 'stoplight',
    label: 'The Stoplight',
    system: 'Astrology',
    headline: 'Move when the signal says go.',
    what: 'Your birth chart, calculated from astronomical data (the Swiss Ephemeris), set against where the planets are right now.',
    body: 'T3D treats the sky as weather. It compares today with your chart and reads it as Go, Slow or Pause.',
    payoff: 'tells you whether today is open.',
    color: 'var(--signal-red)',
    textColor: 'var(--stoplight-text)',
  },
] as const;

/**
 * On a phone the height left over by the words sets how big a drawing can be, so each one is let out past its own sheet:
 * the sheets have empty margins, widest round the Bodygraph. `zoom` is how much, `lift` moves it up by that share of the
 * sheet's height so what is drawn stays between the top bar and the words.
 */
const PHONE_FIT = [{ zoom: 1.35, lift: 9.5 }, { zoom: 1.14, lift: 8 }, { zoom: 1.21, lift: 17 }] as const;
/** Everything on the phone stage that is not the drawing: the bar above, the words, the button below. */
const PHONE_REST = 417;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

function SceneText({ scene, index, compact = false }: { scene: Scene; index: number; compact?: boolean }) {
  return (
    <>
      <p className="t3d-label" style={{ color: scene.textColor, marginBottom: compact ? 8 : 14 }}>
        Lens {index + 1} of 3: {scene.label}
      </p>
      <h3 className="t3d-h2" style={{ marginBottom: compact ? 8 : 16, ...(compact ? { fontSize: 'clamp(22px,6.4vw,28px)' } : {}) }}>{scene.headline}</h3>
      <p style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: compact ? 17 : 'clamp(20px,2vw,26px)', color: scene.textColor, marginBottom: compact ? 8 : 14 }}>
        {scene.system}
      </p>
      <p className="t3d-body" style={{ maxWidth: 480, marginBottom: compact ? 10 : 14, ...(compact ? { fontSize: 14, lineHeight: 1.5 } : {}) }}>{scene.what}</p>
      <p className="t3d-body" style={{ maxWidth: 480, color: 'var(--parchment)', ...(compact ? { fontSize: 14, lineHeight: 1.5 } : {}) }}>{scene.body}</p>
    </>
  );
}

/** The section header. The framework cards used to say this, above a second explanation of the same three lenses. */
function Header() {
  return (
    <header className="wrap" style={{ paddingTop: 'clamp(56px,10vh,120px)', paddingBottom: 'clamp(28px,5vh,56px)' }}>
      <p className="t3d-label" style={{ marginBottom: 20 }}>The framework</p>
      <h2 id="framework-heading" className="t3d-h2" style={{ maxWidth: '24ch', marginBottom: 24 }}>
        Three ways of reading you. One way of using them.
      </h2>
      <p className="t3d-body" style={{ maxWidth: 640 }}>
        Human Design, Numerology and Astrology each answer a different question about you. T3D calculates all three from
        the same birth moment and puts them to work on one thing: the decision in front of you.
      </p>
    </header>
  );
}

/** The resolution: the three lenses read as one set, then the honest limits, then the ask. */
function Close({ cta }: { cta: React.ReactNode }) {
  return (
    <footer className="wrap" style={{ paddingTop: 'clamp(40px,7vh,80px)', paddingBottom: 'clamp(56px,10vh,120px)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: 'clamp(16px,3vw,48px)' }}>
        {SCENES.map((s) => (
          <p key={s.key} style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 'clamp(20px,2vw,26px)', lineHeight: 1.3, color: 'var(--parchment)', margin: 0 }}>
            <span style={{ color: s.textColor }}>{s.label}</span> {s.payoff}
          </p>
        ))}
      </div>
      <p className="t3d-body" style={{ maxWidth: 640, marginTop: 'clamp(24px,4vh,40px)' }}>
        Together they give you one clear read, so you act on purpose instead of by habit. These are interpretive traditions
        for reflection. They do not predict events and are not medical, legal or financial advice.
      </p>
      {cta}
    </footer>
  );
}

export default function TriadStory() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mqMobile = window.matchMedia('(max-width: 767px)');
    const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => { setIsMobile(mqMobile.matches); setReduced(mqReduce.matches); };
    sync();
    mqMobile.addEventListener('change', sync);
    mqReduce.addEventListener('change', sync);
    return () => { mqMobile.removeEventListener('change', sync); mqReduce.removeEventListener('change', sync); };
  }, []);

  const static_ = reduced;

  useEffect(() => {
    if (static_) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = sectionRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const span = Math.max(r.height - window.innerHeight, 1);
      const p = clamp01(-r.top / span);
      setProgress(prev => (Math.abs(prev - p) > 0.004 ? p : prev));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [static_]);

  const cta = (
    <Link href="/#calculator" className="t3d-cta" style={{ width: 'auto', display: 'inline-flex', padding: isMobile ? '14px 28px' : '16px 40px', marginTop: isMobile ? 16 : 32 }}>
      CALCULATE MY PROFILE
    </Link>
  );

  // ── Static layout: Reduce Motion only ───────────────────────────────
  if (static_) {
    return (
      <section id="framework" aria-labelledby="framework-heading" style={{ background: 'var(--base)', position: 'relative' }}>
        <Header />
        <div id="system" className="wrap">
          {SCENES.map((scene, i) => (
            <article key={scene.key} className="t3d-card" style={{ padding: 'clamp(20px,4vw,32px)', marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
                <div style={{ width: '100%', maxWidth: 360 }}>{i === 0 ? <Bodygraph build={1} /> : i === 1 ? <RoadDrawing build={1} /> : <SignalDrawing build={1} />}</div>
              </div>
              <SceneText scene={scene} index={i} />
            </article>
          ))}
        </div>
        <Close cta={cta} />
      </section>
    );
  }

  // ── Pinned scroll story ────────────────────────────────────────────────────
  const active = progress < 0.34 ? 0 : progress < 0.67 ? 1 : 2;
  const vehicleBuild = clamp01(progress / 0.26);
  const roadBuild = clamp01((progress - 0.34) / 0.26);
  const signalBuild = clamp01((progress - 0.67) / 0.26);
  const scene = SCENES[active];
  const layer = (i: 0 | 1 | 2): React.CSSProperties => {
    if (!isMobile) return {};
    const { zoom, lift } = PHONE_FIT[i];
    return { inset: `-${lift}% -${(zoom - 1) * 50}% auto` };
  };
  const marks = (
    <div role="presentation" className="story-marks" style={{ display: 'flex', gap: isMobile ? 6 : 8, marginTop: isMobile ? 0 : 36 }}>
      {SCENES.map((s, i) => (
        <span key={s.key} style={{ width: isMobile ? 26 : 48, height: 3, background: i <= active ? s.color : 'var(--step-off)', transition: 'background 0.4s var(--ease)' }} />
      ))}
    </div>
  );

  return (
    <section id="framework" aria-labelledby="framework-heading" style={{ background: 'var(--base)', position: 'relative' }}>
      <Header />
      <div id="system" ref={sectionRef} style={{ height: isMobile ? '230svh' : '230vh', position: 'relative' }}>
      <div className="story-stage" style={{
        position: 'sticky', top: 0, height: isMobile ? '100svh' : '100vh', overflow: 'hidden',
        background: `radial-gradient(90% 80% at 25% 50%, ${active === 0 ? 'rgba(229,169,60,0.10)' : active === 1 ? 'rgba(31,138,77,0.12)' : 'rgba(217,83,83,0.10)'} 0%, var(--base) 70%)`,
        transition: 'background 0.6s var(--ease)',
        display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gridTemplateRows: isMobile ? 'auto 1fr' : undefined, alignItems: 'center',
        padding: isMobile ? '62px 20px 64px' : '80px clamp(24px,5vw,80px) 40px', gap: isMobile ? 10 : 'clamp(24px,4vw,64px)',
      }}>
        <div className="story-draw" style={{ position: 'relative', width: '100%', maxWidth: isMobile ? `max(112px, min(290px, calc((100svh - var(--story-rest, ${PHONE_REST}px)) * ${SHEET_W} / ${SHEET_H})))` : `min(470px, calc((100vh - 130px) * ${SHEET_W} / ${SHEET_H}))`, justifySelf: 'center', aspectRatio: `${SHEET_W} / ${SHEET_H}` }}>
          <div aria-hidden={active !== 0} className="story-layer" style={{ opacity: active === 0 ? 1 : 0, ...layer(0) }}><Bodygraph build={vehicleBuild} /></div>
          <div aria-hidden={active !== 1} className="story-layer" style={{ opacity: active === 1 ? 1 : 0, ...layer(1) }}><RoadDrawing build={roadBuild} /></div>
          <div aria-hidden={active !== 2} className="story-layer" style={{ opacity: active === 2 ? 1 : 0, ...layer(2) }}><SignalDrawing build={signalBuild} /></div>
        </div>

        {/* Above the drawing, whose glow reaches down behind these words on a phone. */}
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div className="story-kicker" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: isMobile ? 12 : 28 }}>
            <p className="t3d-label" style={{ margin: 0 }}>One journey, three lenses</p>
            {isMobile ? marks : null}
          </div>
          <div aria-live="polite" key={scene.key} style={{ animation: 'sceneIn 0.5s var(--ease) both' }}>
            <SceneText scene={scene} index={active} compact={isMobile} />
          </div>
          {isMobile ? null : marks}
        </div>
      </div>
      </div>
      <Close cta={cta} />
    </section>
  );
}
