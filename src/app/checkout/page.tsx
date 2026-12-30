'use client';

/**
 * T3D Checkout Page — /checkout?product=<slug>
 *
 * Product-agnostic: defaults to the Sovereign Report ('sovereign-report')
 * when no ?product= param is present, so existing links keep working.
 * Name/price/description come back from /api/stripe/create-payment-intent
 * (looked up server-side by product slug) rather than being hardcoded here.
 *
 * Flow:
 *   1. No email yet → asks where the report should go (the calculator does not ask)
 *   2. Calls /api/stripe/create-payment-intent → gets clientSecret + product info
 *   3. Stripe Elements renders the payment form
 *   4. User pays → Stripe redirects to /report on success
 */

import { useState, useEffect, useCallback, Suspense } from 'react';
import { SUPPORT_EMAIL } from '@/lib/contact';
import { useSearchParams } from 'next/navigation';
import { loadStripe } from '@stripe/stripe-js/pure';
import { REPORTS_OPEN, SOON_FREE, SOON_TITLE } from '@/lib/products/sales';
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import Image  from 'next/image';
import Link   from 'next/link';
import Nav    from '@/components/navigation/Nav';
import Footer from '@/components/navigation/Footer';
import ErrorText from '@/components/ErrorText';
import { rememberedEmail, saveEmail } from '@/lib/saveEmail';
import { useT3DStore } from '@/store/useT3DStore';
import { AI_NOTE, PRODUCT_DISPLAY, PRODUCT_ORDER } from '@/lib/products/catalog';

// ─── Load Stripe once — outside component ─────────────────────────────────────
const stripePromise = REPORTS_OPEN ? loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!) : null;

// ─── Stripe Elements appearance ───────────────────────────────────────────────
const APPEARANCE = {
  appearance: {
    theme: 'night' as const,
    variables: {
      colorPrimary:    '#C83E3E',
      colorBackground: '#111113',
      colorText:       '#F5F5F3',
      colorDanger:     '#F58A87',
      fontFamily:      "'DM Sans', system-ui, sans-serif",
      borderRadius:    '0px',
    },
    rules: {
      '.Input': {
        border:          '1px solid rgba(245,245,243,0.15)',
        backgroundColor: '#111113',
        color:           '#F5F5F3',
        fontSize:        '16px',
        padding:         '14px',
      },
      '.Input:focus': { border: '1px solid #F5F5F3', boxShadow: 'none' },
      '.Label': {
        color:         'rgba(245,245,243,0.40)',
        fontSize:      '10px',
        fontWeight:    '500',
        letterSpacing: '0.15em',
        textTransform: 'uppercase',
      },
      '.Error': { color: '#F58A87', fontSize: '15px', marginTop: '6px' },
    },
  },
};

// ─── Product info returned by /api/stripe/create-payment-intent ──────────────
interface ProductInfo {
  slug:        string;
  name:        string;
  description: string;
  priceCents:  number;
}

// ─── What's included, per product ──────────────────────────────────────────────
// Three purchasable products as of the Base/Advanced/Sovereign repricing:
//   'base-report'               — the original report, now the entry tier
//   'advanced-sovereign-report' — the deepened report, sold standalone (the
//                                  completion upsell for Base Report buyers)
//   'sovereign-report'          — T3D's hero product: both of the above,
//                                  bundled as the complete framework
const BASE_INCLUDES = [
  { label: 'The Vehicle',   text: 'Human Design — your Type, Strategy, Authority, and Profile, plus the centers that shape how you make decisions.' },
  { label: 'The Road',      text: 'Numerology — your Life Path, current Pinnacle, Challenges, and (with your full name) your complete name-based blueprint.' },
  { label: 'The Stoplight', text: 'Dual-Zodiac Astrology — your Tropical and Sidereal Big Three, read together as two complementary lenses on the same chart.' },
  { label: 'Synthesis', text: 'A synthesis written specifically for your exact configuration, plus a Navigation Card made for your phone.' },
] as const;

const ADVANCED_INCLUDES = [
  { label: 'The Vehicle',     text: 'The Vehicle, deepened — every active gate and channel, your bridges, your full circuitry, your Incarnation Cross, your Godhead, Light & Shadow, and your two Vehicles, Earthly and Cosmic.' },
  { label: 'The Road',        text: 'The Road, deepened — your Hidden Passion and Karmic Lessons, plus all Four Pinnacles and Four Challenges across your whole life, not just your current season.' },
  { label: 'The Stoplight',   text: 'The Stoplight, deepened — Mercury, Venus, Mars, Jupiter, and Saturn by sign; Uranus, Neptune, and Pluto by house; plus your live, currently-active transits.' },
  { label: 'Integration', text: 'The Integration — how all three systems stack into one decision hierarchy, where people usually get the order wrong, and a synthesis written for your exact configuration.' },
] as const;

const COMPLETE_INCLUDES = [
  { label: 'Base Report',     text: 'The full Base Report — all three systems, Human Design, Numerology, and Astrology, woven into one navigation guide.' },
  { label: 'Advanced Report', text: 'The full Advanced Report — every gate and channel, all Four Pinnacles and Challenges, every personal and outer planet, plus your live transits.' },
  { label: 'Delivery',   text: 'Both complete reports, delivered together as one download — nothing held back, nothing to unlock later.' },
  { label: 'Price',    text: 'The same $44 as buying both separately ($11 + $33) — priced as one purchase because this is the version most people actually want.' },
] as const;

interface IncludeItem { label: string; text: string; }

const INCLUDES_BY_SLUG: Record<string, readonly IncludeItem[]> = {
  'base-report':               BASE_INCLUDES,
  'advanced-sovereign-report': ADVANCED_INCLUDES,
  'sovereign-report':          COMPLETE_INCLUDES,
};

// Headline + price-row subtitle, same per-slug pattern. Falls back to the
// complete bundle's copy for an unrecognized slug — matches productSlug's
// own fallback below ('sovereign-report' when ?product= is missing).
const HEADLINE_BY_SLUG: Record<string, string> = {
  'base-report':               'Unlock your Base Report.',
  'advanced-sovereign-report': 'Complete your Sovereign Report.',
  'sovereign-report':          'Unlock your complete Sovereign Report.',
};

const SUBTITLE_BY_SLUG: Record<string, string> = {
  'base-report':               '40+ PAGES · INSTANT DELIVERY · ONE-TIME',
  'advanced-sovereign-report': '30+ PAGES · INSTANT DELIVERY · ONE-TIME',
  'sovereign-report':          '80+ PAGES · TWO COMPLETE REPORTS · ONE-TIME',
};

// ─── Inner payment form (must live inside <Elements>) ─────────────────────────
function CheckoutForm({ email, leadId, orderId, productSlug, priceLabel }: { email: string; leadId: number | null; orderId: number | null; productSlug: string; priceLabel: string }) {
  const stripe   = useStripe();
  const elements = useElements();
  const [busy,  setBusy]  = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;
    setBusy(true);
    setError('');

    const returnUrl = `${window.location.origin}/report?leadId=${leadId ?? ''}` + (orderId ? `&orderId=${orderId}` : '') + `&product=${encodeURIComponent(productSlug)}`;

    const { error: stripeError } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url:    returnUrl,
        receipt_email: email || undefined,
      },
    });

    // Only reaches here if there was an error — Stripe redirects on success
    if (stripeError) {
      setError(stripeError.message ?? 'Payment failed. Please try again.');
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <PaymentElement options={{ layout: 'tabs' }} />

      {error && (
        <ErrorText>{error}</ErrorText>
      )}

      <button
        type="submit"
        disabled={!stripe || busy}
        className="t3d-cta"
        style={{ opacity: busy ? 0.65 : 1, cursor: busy ? 'not-allowed' : 'pointer' }}
      >
        {busy ? 'PROCESSING…' : `PAY ${priceLabel} — UNLOCK MY REPORT`}
      </button>

      <p className="t3d-label" style={{ textAlign: 'center', color: 'var(--parchment-40)' }}>
        SECURED BY STRIPE · 256-BIT ENCRYPTION · NO CARD DATA STORED
      </p>

      <p className="t3d-body" style={{ textAlign: 'center', fontSize: 14, color: 'var(--parchment-70)', margin: 0 }}>
        {AI_NOTE}
      </p>

      <p className="t3d-body" style={{ textAlign: 'center', fontSize: 14, color: 'var(--parchment-40)', margin: 0 }}>
        Your report is a digital product, sent to your email after payment. It is for
        reflection and entertainment, not advice. Questions? Email{' '}
        <a href={`mailto:${SUPPORT_EMAIL}`} style={{ color: 'inherit', textDecoration: 'underline' }}>{SUPPORT_EMAIL}</a>.
        See our <a href="/terms" style={{ color: 'inherit', textDecoration: 'underline' }}>terms of use</a>{' '}
        and <a href="/privacy" style={{ color: 'inherit', textDecoration: 'underline' }}>privacy policy</a>.
      </p>
    </form>
  );
}

// ─── Where the report goes ────────────────────────────────────────────────────
// The calculator shows its results without an address, so this is where a buyer gives one: before the card, never after.
function EmailStep({ current, onSaved }: { current: string | null; onSaved: () => void }) {
  // Only ever drawn once there are results, which a page from the server never has, so reading the browser is safe.
  const [email, setEmail] = useState(() => current || rememberedEmail());
  const [error, setError] = useState<string | null>(null);
  const [busy,  setBusy]  = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    const problem = await saveEmail(email, false);
    setBusy(false);
    if (problem) { setError(problem); document.getElementById('order-email')?.focus(); return; }
    onSaved();
  }

  return (
    <form onSubmit={submit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <label htmlFor="order-email" className="t3d-body" style={{ color: 'var(--parchment)' }}>Where should we send your report?</label>
      <input
        id="order-email" name="email" type="email" autoComplete="email" placeholder="Your email address"
        className={`t3d-input ${error ? 'error' : ''}`} value={email}
        onChange={e => { setEmail(e.target.value); setError(null); }}
        aria-invalid={!!error} aria-describedby={error ? 'order-email-error' : 'order-email-note'}
      />
      {error && <ErrorText id="order-email-error">{error}</ErrorText>}
      <p id="order-email-note" className="t3d-body" style={{ fontSize: 14 }}>
        Your report and receipt go to this address. It does not add you to our mailing list.
      </p>
      <button type="submit" className="t3d-cta" disabled={busy} style={{ marginTop: 10 }}>{busy ? 'SAVING…' : 'CONTINUE TO PAYMENT'}</button>
    </form>
  );
}

// ─── Main checkout page ────────────────────────────────────────────────────────
// useSearchParams() requires a Suspense boundary in the App Router, or the
// whole route silently deopts to client-only rendering — so the actual page
// body lives in CheckoutPageInner and this just wraps it.
export default function CheckoutPage() {
  // Closed: no order form, no card boxes, and Stripe is never loaded.
  if (!REPORTS_OPEN) return <ReportsClosed />;
  return (
    <Suspense fallback={null}>
      <CheckoutPageInner />
    </Suspense>
  );
}

function ReportsClosed() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="lost">
        <div>
          <h1 className="lost__title">{SOON_TITLE}</h1>
          <p className="lost__body">{SOON_FREE}</p>
          <div className="lost__acts">
            <Link href="/#calculator" className="t3d-cta">CALCULATE MY PROFILE</Link>
            <Link href="/pricing" className="t3d-ghost">See the three reports</Link>
          </div>
        </div>
        <Image src="/report-pages/tier-sovereign-report.webp" alt="Pages from the Sovereign Report" width={900} height={651} sizes="(max-width: 860px) 92vw, 480px" style={{ width: '100%', height: 'auto' }} />
      </main>
      <Footer />
    </>
  );
}

function CheckoutPageInner() {
  const { results } = useT3DStore();
  const leadId = results?.leadId ?? null;
  const email  = results?.email ?? null;
  const [askEmail, setAskEmail] = useState(!email);

  const searchParams = useSearchParams();
  // An old or mistyped link still lands on a real report.
  const asked = searchParams.get('product') ?? '';
  const initialProductSlug = PRODUCT_DISPLAY[asked] ? asked : 'sovereign-report';

  const [clientSecret, setClientSecret] = useState('');
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState('');
  const [product,      setProduct]      = useState<ProductInfo | null>(null);
  const [orderId,      setOrderId]      = useState<number | null>(null);
  const [productSlug,  setProductSlug]  = useState(initialProductSlug);

  // Cosmetic fallback (catalog.ts, same static copy the pricing page uses)
  // for the instant between clicking a different tier and the new
  // PaymentIntent coming back — keeps the order summary in sync with the
  // switcher right away instead of showing the previous tier's numbers.
  const fallbackDisplay = PRODUCT_DISPLAY[productSlug];
  const priceLabel  = product ? `$${Math.round(product.priceCents / 100)}` : (fallbackDisplay?.priceLabel ?? '$44');
  const productName = product?.name ?? fallbackDisplay?.name ?? 'Sovereign Report';

  // Switching tiers means a different price, so it needs a brand-new
  // PaymentIntent (a Stripe PaymentIntent's amount is fixed at creation) —
  // clearing clientSecret/product/orderId immediately avoids a flash of
  // the old tier's payment form while the new one is created.
  function handleSelectTier(slug: string) {
    if (slug === productSlug || loading) return;
    setProduct(null);
    setClientSecret('');
    setOrderId(null);
    setProductSlug(slug);
  }

  // Pulled out of the effect and wrapped in useCallback so the "Try Again"
  // button (server/DB failures) can call the exact same logic instead of
  // duplicating it — see the error-state render below for why that case is
  // handled separately from "no calculator results."
  const createIntent = useCallback(async () => {
    setLoading(true);
    setError('');
    // A payment form belongs to one chart, one address and one report. Never leave an old one standing.
    setClientSecret('');
    setOrderId(null);

    // Nobody is asked for a card before we know whose chart this is and where the report goes.
    if (!leadId || !email) { setLoading(false); return; }

    try {
      const res = await fetch('/api/stripe/create-payment-intent', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId,
          productSlug,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.clientSecret) {
        throw new Error(data.error ?? 'Failed to initialize checkout.');
      }
      setClientSecret(data.clientSecret);
      if (data.product) setProduct(data.product as ProductInfo);
      if (typeof data.orderId === 'number') setOrderId(data.orderId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }, [leadId, email, productSlug]);

  useEffect(() => {
    createIntent();
  }, [createIntent]);

  // A report is made from a chart, so without one there is nothing to buy yet. Say that, instead of showing an order form.
  if (!leadId) {
    return (
      <>
        <Nav />
        <main id="main" tabIndex={-1} className="lost">
          <div>
            <h1 className="lost__title">First, your birth details.</h1>
            <p className="lost__body">
              The {productName} is made from your own chart, so run the free calculator and you can come straight back here to buy it.
              Results stay only while this page is open. If you refreshed or opened a new tab, please run it once more.
            </p>
            <div className="lost__acts">
              <Link href={`/?product=${productSlug}#calculator`} className="t3d-cta">CALCULATE MY PROFILE</Link>
              <Link href="/pricing" className="t3d-ghost">See the three reports</Link>
            </div>
          </div>
          <Image src={`/report-pages/tier-${productSlug}.webp`} alt={`Pages from the ${productName}`} width={900} height={651} sizes="(max-width: 860px) 92vw, 480px" style={{ width: '100%', height: 'auto' }} />
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} style={{ position: 'relative', zIndex: 1 }}>
        <div style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: 'clamp(48px,7vh,88px) clamp(20px,4vw,40px)',
        }}>

          {/* Page header */}
          <div style={{ marginBottom: 'clamp(32px,5vh,52px)' }}>
            <p className="t3d-label" style={{ color: 'var(--parchment-40)', marginBottom: 12 }}>
              Checkout: {productName}
            </p>
            <h1 className="t3d-h2">
              {HEADLINE_BY_SLUG[productSlug] ?? `Unlock your ${productName}.`}
            </h1>
          </div>

          <div className="t3d-divider" style={{ marginBottom: 'clamp(32px,5vh,52px)' }} />

          {/* Two-column layout */}
          <div className="co-grid">

            {/* LEFT — Order summary */}
            <div className="co-order">
              {/* Tier switcher — lets a visitor change which report
                  they're buying without leaving checkout or losing their
                  calculator results. Native radio inputs: full keyboard
                  support (arrow keys move between options, same as any
                  browser radio group) and screen readers announce the
                  group and selection state without reinventing either. */}
              <fieldset style={{ border: 'none', padding: 0, margin: '0 0 32px' }}>
                <legend className="t3d-label" style={{ color: 'var(--parchment-40)', marginBottom: 14, padding: 0 }}>
                  Choose your report
                </legend>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {PRODUCT_ORDER.map((slug) => {
                    const display = PRODUCT_DISPLAY[slug];
                    const active  = slug === productSlug;
                    return (
                      <label
                        key={slug}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 12,
                          minHeight: 48,
                          padding: '12px 16px',
                          border: active ? '1px solid var(--amber)' : '1px solid var(--card-border)',
                          background: active ? 'var(--amber-wash)' : 'transparent',
                          cursor: loading ? 'not-allowed' : 'pointer',
                          opacity: loading && !active ? 0.5 : 1,
                          transition: 'border-color 0.2s ease, background 0.2s ease',
                        }}
                      >
                        <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <input
                            type="radio"
                            name="t3d-tier"
                            value={slug}
                            checked={active}
                            onChange={() => handleSelectTier(slug)}
                            disabled={loading}
                            style={{ colorScheme: 'dark', accentColor: 'var(--amber)', width: 20, height: 20, flexShrink: 0, cursor: loading ? 'not-allowed' : 'pointer' }}
                          />
                          <span className="t3d-body" style={{ fontSize: 15, color: active ? 'var(--parchment)' : 'var(--parchment-70)' }}>
                            {display.name}
                          </span>
                        </span>
                        <span className="t3d-label" style={{ color: active ? 'var(--amber)' : 'var(--parchment-40)', flexShrink: 0 }}>
                          {display.priceLabel}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <p className="t3d-label" style={{ color: 'var(--parchment-40)', marginBottom: 20 }}>
                Your order
              </p>

              {/* Price row */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                padding: '20px 0',
                borderTop:    '1px solid var(--card-border)',
                borderBottom: '1px solid var(--card-border)',
                marginBottom: 28,
              }}>
                <div>
                  <p style={{
                    fontFamily: "'Playfair Display', serif",
                    fontSize: 'clamp(1.1rem,2vw,1.4rem)',
                    color: 'var(--parchment)',
                    fontWeight: 400,
                  }}>
                    T3D {productName}
                  </p>
                  <p className="t3d-label" style={{ color: 'var(--parchment-40)', marginTop: 4 }}>
                    {SUBTITLE_BY_SLUG[productSlug] ?? 'INSTANT DELIVERY · ONE-TIME'}
                  </p>
                </div>
                <span style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: 'clamp(1.6rem,2.5vw,2.2rem)',
                  color: 'var(--amber)',
                  fontWeight: 400,
                }}>
                  {priceLabel}
                </span>
              </div>

            </div>

            {/* RIGHT — Stripe payment form */}
            <div className="co-pay">
              <p className="t3d-label" style={{ color: 'var(--parchment-40)', marginBottom: 20 }}>
                Secure payment
              </p>

              <div style={{
                border: '1px solid var(--card-border)',
                background: 'rgba(13,13,14,0.88)',
                padding: 'clamp(24px,3vw,36px)',
              }}>
                {/* The address first, then the card */}
                {leadId && askEmail && (
                  <EmailStep current={email} onSaved={() => setAskEmail(false)} />
                )}
                {leadId && email && !askEmail && (
                  <div style={{ marginBottom: 20 }}>
                    <p className="t3d-body" style={{ fontSize: 15, overflowWrap: 'anywhere' }}>
                      Your report goes to <strong style={{ color: 'var(--parchment)', fontWeight: 500 }}>{email}</strong>
                    </p>
                    <button type="button" className="results__quiet" onClick={() => setAskEmail(true)}>Use another address</button>
                  </div>
                )}

                {/* Loading state */}
                {loading && !askEmail && (
                  <div style={{ textAlign: 'center', padding: '40px 0' }}>
                    <p className="t3d-label" style={{
                      color: 'var(--parchment-40)',
                      animation: 'pulse 1.5s ease-in-out infinite',
                    }}>
                      INITIALIZING SECURE CHECKOUT…
                    </p>
                  </div>
                )}

                {/* Something failed on our side: the calculator was completed, so there is nothing for them to go back and fix. */}
                {error && !loading && !(leadId && askEmail) && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <ErrorText>{error}</ErrorText>
                    <p className="t3d-body" style={{ fontSize: 15 }}>
                      This is on our end, not something you did. Please try again in a moment.
                    </p>
                    <button onClick={() => createIntent()} className="t3d-ghost" style={{ width: 'auto', marginTop: 8 }}>
                      TRY AGAIN
                    </button>
                  </div>
                )}

                {/* Payment form */}
                {clientSecret && !loading && email && !askEmail && (
                  <Elements
                    key={clientSecret}
                    stripe={stripePromise}
                    options={{ clientSecret, ...APPEARANCE }}
                  >
                    <CheckoutForm email={email} leadId={leadId} orderId={orderId} productSlug={productSlug} priceLabel={priceLabel} />
                  </Elements>
                )}
              </div>
            </div>

            {/* What is in it. On a phone this comes after the payment box, so nobody scrolls past a list to pay. */}
            <div className="co-more">
              {/* Includes list */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {(() => {
                  const includes = INCLUDES_BY_SLUG[productSlug] ?? COMPLETE_INCLUDES;
                  return includes.map((item, i) => (
                  <div key={item.label} style={{
                    display: 'flex',
                    gap: 14,
                    alignItems: 'flex-start',
                    padding: '14px 0',
                    borderBottom: i < includes.length - 1 ? '1px solid var(--card-border)' : 'none',
                  }}>
                    <span style={{
                      flexShrink: 0, width: 20, height: 20,
                      background: 'rgba(229,169,60,0.12)',
                      border: '1px solid rgba(229,169,60,0.3)',
                      display: 'grid', placeItems: 'center',
                    }}>
                      <svg viewBox="0 0 12 12" fill="none" width={10} height={10} aria-hidden>
                        <path d="M2 6l3 3 5-5" stroke="var(--amber)" strokeWidth="1.5" strokeLinecap="round" />
                      </svg>
                    </span>
                    <div>
                      <p className="t3d-label" style={{ color: 'var(--amber)', marginBottom: 3 }}>
                        {item.label}
                      </p>
                      <p className="t3d-body" style={{ fontSize: 15, lineHeight: 1.6 }}>{item.text}</p>
                    </div>
                  </div>
                  ));
                })()}
              </div>

              {/* Back link */}
              <div style={{ marginTop: 32 }}>
                <Link href="/#calculator" style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 15,
                  color: 'var(--parchment-70)',
                  textDecoration: 'none',
                  minHeight: 48,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}>
                  ← Back to calculator
                </Link>
              </div>
            </div>

          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
