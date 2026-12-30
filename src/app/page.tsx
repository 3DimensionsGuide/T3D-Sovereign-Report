'use client';

/**
 * The home page: the promise (hero), the three lenses (TriadStory), where they come from (Origins), the free
 * calculator, what a report looks like (WhatsInside), questions, and the free chart pages.
 */

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Nav from '@/components/navigation/Nav';
import Footer from '@/components/navigation/Footer';
import { Suspense } from 'react';
import { useT3DStore } from '@/store/useT3DStore';
import CalculatorForm from '@/components/calculator/CalculatorForm';
import CalculatorStage from '@/components/calculator/CalculatorStage';
import ProductSelectionSync from '@/components/ProductSelectionSync';
import TriadStory from '@/components/home/TriadStory';
import HeroStage from '@/components/home/HeroStage';
import Origins from '@/components/home/Origins';
import WhatsInside from '@/components/home/WhatsInside';
import FAQ from '@/components/home/FAQ';

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────
export default function HomePage() {
  const { results }    = useT3DStore();

  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  // The sticky phone button hides while the calculator, or the same button on the page itself, is on screen:
  // two of one button at once is one too many.
  const [calcInView, setCalcInView] = useState(false);
  useEffect(() => {
    const els = document.querySelectorAll('#calculator, main a.t3d-cta[href="/#calculator"]');
    if (!els.length || typeof IntersectionObserver === 'undefined') return;
    const seen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); }
      setCalcInView(seen.size > 0);
    }, { rootMargin: '0px 0px -56px 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // The intro video opens over the page from the hero link (it used to sit beside the calculator,
  // competing with the form at the moment someone is entering their details).
  const introRef = useRef<HTMLDialogElement>(null);
  const [introOpened, setIntroOpened] = useState(false);
  const openIntro = (e?: { preventDefault: () => void }) => {
    e?.preventDefault();
    const d = introRef.current;
    setIntroOpened(true);
    if (d && !d.open) d.showModal();
  };
  const closeIntro = () => introRef.current?.close();
  useEffect(() => {
    if (window.location.hash === '#intro') openIntro();
  }, []);

  return (
    <>
      <Suspense fallback={null}>
        <ProductSelectionSync />
      </Suspense>
      <Nav />

      <main id="main" tabIndex={-1} style={{ position: 'relative', zIndex: 10, }}>

        {/* ═══════════════════════════════════════════════════════════════════
            SECTION 1 — HERO
            padding-top 160px / padding-bottom 200px
            Asymmetric 60/40 split — content left, compass right
            ═══════════════════════════════════════════════════════════════════ */}
        <section id="hero" className="hero-section">
          <div className="hero-grid">

            {/* The argument. Left on a desktop, below the subject on a phone. */}
            <div className="hero-col">

              <p className="t3d-label hero-label" style={{ color: 'var(--parchment-40)', display: 'flex', alignItems: 'center', gap: 10, animation: 'rise 0.6s var(--ease) 0.1s both' }}>
                <span style={{ width: 6, height: 6, background: 'var(--crimson)', display: 'block', flexShrink: 0 }} aria-hidden />
                Human Design, Numerology and Astrology
              </p>

              <h1 className="t3d-h1 hero-h1" style={{ animation: 'rise 0.8s var(--ease) 0.3s both', marginBottom: 20 }}>
                Know your<br />
                <em style={{ color: 'var(--amber)', fontStyle: 'italic' }}>vehicle.</em><br />
                Read your<br />
                <em style={{ color: 'var(--road-text)', fontStyle: 'italic' }}>road.</em><br />
                Time every<br />
                <em style={{ color: 'var(--stoplight-text)', fontStyle: 'italic' }}>move.</em>
              </h1>

              <p className="hero-sub" style={{ animation: 'rise 0.8s var(--ease) 0.45s both' }}>
                Three ancient systems. One precision instrument.<br />
                Enter your birth details and see your Human Design Type, Life Path and birth chart. Free, in about a minute. No email needed.<br />
                Afterwards, add your email to get your chart pages as a free PDF.
              </p>

              <div className="hero-actions" style={{ animation: 'rise 0.8s var(--ease) 0.55s both', display: 'flex', flexDirection: 'column', gap: 12 }}>
                <Link href="/#calculator" className="t3d-cta">
                  CALCULATE MY PROFILE
                </Link>
                <a href="#framework" className="t3d-ghost">
                  SEE HOW IT WORKS
                </a>
                <a href="#intro" className="hero-intro-link" onClick={openIntro}>
                  <span aria-hidden>▶</span> Watch the 3-minute intro
                </a>
              </div>

            </div>

            {/* The subject, in five planes. Decorative: the seal's words are in the H1. */}
            <HeroStage />

          </div>
        </section>

        {/* Section divider */}
        <div className="t3d-divider" />

        {/* ═══════════════════════════════════════════════════════════════════
            SECTION 2 — THE THREE DIMENSIONS
            Inherits base section spacing
            Sharp card borders, zero radius
            ═══════════════════════════════════════════════════════════════════ */}
        <TriadStory />

        {/* Section divider */}
        <div className="t3d-divider" />

        {/* The primer sits between the metaphors and the calculator, for anyone meeting
            these traditions for the first time. The framework's own button skips past it
            straight to the calculator for anyone who is already ready. */}
        <Origins />

        {/* Section divider */}
        <div className="t3d-divider" />

        {/* ═══════════════════════════════════════════════════════════════════
            SECTION 3 — CALCULATOR
            One centred panel. The form owns this moment; the intro video opens from the hero.
            ═══════════════════════════════════════════════════════════════════ */}
        <section
          id="calculator"
          className="calc-section"
        >
          <CalculatorStage>
          <div className="calc-grid">
            <div className="calc-panel t3d-framed">
              <div style={{ marginBottom: 24 }}>
                <h2 className="t3d-label" style={{ color: 'var(--amber)', marginBottom: 10 }}>
                  Free calculator
                </h2>
                <p className="t3d-body" style={{ fontSize: 14 }}>
                  Free and instant. No email or credit card needed.
                </p>
                <p className="t3d-body" style={{ fontSize: 14, marginTop: 6, color: 'var(--parchment-70)' }}>
                  Once you have seen your results, we can email you your free chart pages: your Bodygraph, your four Pinnacles and your birth chart, as a PDF.
                </p>
              </div>

              <div className="t3d-divider" style={{ marginBottom: 28 }} />

              <CalculatorForm />
            </div>
          </div>
          </CalculatorStage>
        </section>

        <div className="t3d-divider" />

        <WhatsInside />

        <div className="t3d-divider" />

        <FAQ />

        <div className="t3d-divider" />

        {/* Closing invitation: the page used to end on the questions. This is the free chart
            pages offer, for whoever has read all the way down. */}
        <section className="closing-band" aria-labelledby="closing-title">
          <div className="closing-grid">
            <div>
              <p className="t3d-label" style={{ color: 'var(--amber)', marginBottom: 14 }}>Free with your calculation</p>
              <h2 id="closing-title" className="t3d-h2" style={{ marginBottom: 16 }}>Your chart, on paper.</h2>
              <p className="t3d-body" style={{ maxWidth: 460, marginBottom: 28 }}>
                Run the calculator, then add your email and we will send your Bodygraph, your four Pinnacles
                and your birth chart as a PDF. Free, and yours to keep.
              </p>
              <Link href="/#calculator" className="t3d-cta" style={{ width: 'auto', display: 'inline-flex', padding: '16px 40px' }}>
                CALCULATE MY PROFILE
              </Link>
            </div>
            <Image
              src="/report-pages/sample-pages.webp"
              alt="The three free chart pages: a Bodygraph, the four Pinnacles and a birth chart wheel"
              width={1399}
              height={1000}
              sizes="(max-width: 767px) 92vw, 560px"
              style={{ width: '100%', height: 'auto' }}
            />
          </div>
        </section>



        {/* The 3-minute intro, opened from the hero link. */}
        <dialog id="intro" ref={introRef} className="intro-dialog" aria-labelledby="intro-title"
          onClose={() => introRef.current?.querySelector('video')?.pause()}>
          <div className="intro-head">
            <h2 id="intro-title" className="t3d-label" style={{ color: 'var(--parchment-70)' }}>What is T3D? A 3-minute introduction</h2>
            <button type="button" className="intro-close" onClick={closeIntro} aria-label="Close the video">×</button>
          </div>
          {/* Nothing of the film is fetched until somebody opens it. */}
          {introOpened && (
            <video
              controls
              playsInline
              preload="metadata"
              poster="/videos/t3d-intro-poster.webp"
              style={{ width: '100%', display: 'block', aspectRatio: '16/9', background: '#000' }}
            >
              {/* A lighter copy for phones. It comes first, because the first match wins. */}
              <source src="/videos/t3d-intro-phone.mp4" type="video/mp4" media="(max-width: 767px)" />
              <source src="/videos/t3d-intro.mp4" type="video/mp4" />
              <track kind="captions" src="/videos/t3d-intro.vtt" srcLang="en" label="English" />
            </video>
          )}
          {/* The car model's licence asks for this line wherever the film is shown. */}
          <p className="intro-credit">
            Car model: <a href="https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept" target="_blank" rel="noopener noreferrer">Car Concept</a> by Eric Chadwick, Darmstadt Graphics Group GmbH, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>. Changed for this film.
          </p>
        </dialog>
      </main>

      <Footer />

      {/* Mobile sticky CTA — fixed bottom with safe area padding */}
      {isMobile && !results && !calcInView && (
        <div style={{
          position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 200,
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        }}>
          <Link href="/#calculator" className="t3d-cta" style={{ borderRadius: 0 }}>
            CALCULATE MY PROFILE
          </Link>
        </div>
      )}
      {/* Spacer so sticky CTA doesn't overlap footer on mobile */}
      {isMobile && <div style={{ height: 56 }} />}
    </>
  );
}
