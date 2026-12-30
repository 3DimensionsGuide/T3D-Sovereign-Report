/**
 * T3D Pricing Page — /pricing
 *
 * Server Component: fetches the live `products` rows (DB is the price/
 * name/description source of truth) and merges them with PRODUCT_DISPLAY
 * (src/lib/products/catalog.ts) for the marketing copy the DB doesn't
 * carry — tagline, "what's included," CTA verb. If a price in the DB
 * ever drifts from catalog.ts's static priceLabel, the DB wins for the
 * big display number; catalog.ts is cosmetic copy only.
 *
 * No client interactivity needed — every CTA is a plain <Link> to
 * /?product=<slug>#calculator. ProductSelectionSync (rendered on the
 * homepage) picks the slug up from that URL and stores it, so it
 * survives through the calculator into checkout. Keeping this page a
 * pure Server Component (no 'use client') is also the fastest possible
 * LCP for a page whose entire job is to get a visitor to decide.
 *
 * Forced dynamic (see `dynamic` export below): without it, Next.js
 * tries to statically prerender this page at `next build` time, which
 * means every production build would require a live, fully-migrated
 * DB connection just to compile — fragile, and wrong anyway since
 * pricing should always reflect the live `products` table, not a
 * snapshot frozen at the last build.
 */

import ComingSoon from '@/components/ComingSoon';
import { REPORTS_OPEN } from '@/lib/products/sales';
import Link from 'next/link';
import Image from 'next/image';
import Nav from '@/components/navigation/Nav';
import Footer from '@/components/navigation/Footer';
import { getActiveProducts } from '@/lib/products/queries';
import { AI_NOTE, PRODUCT_DISPLAY, PRODUCT_ORDER } from '@/lib/products/catalog';

const SITE = process.env.NEXT_PUBLIC_APP_URL ?? 'https://3dimensions.guide';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Pricing',
  alternates: { canonical: '/pricing' },
  description: 'Choose your depth: the Base Report, the Advanced Report, or the complete Sovereign Report.',
};

export default async function PricingPage() {
  const dbProducts = await getActiveProducts();
  const bySlug = new Map(dbProducts.map((p) => [p.slug, p]));

  // Walk PRODUCT_ORDER (not the DB rows) so display order is deliberate
  // and stable — DB rows without a catalog.ts entry, or an inactive/
  // missing DB row, are simply skipped rather than breaking the page.
  const tiers = PRODUCT_ORDER
    .map((slug) => {
      const dbProduct = bySlug.get(slug);
      const display   = PRODUCT_DISPLAY[slug];
      if (!dbProduct || !display) return null;
      return { dbProduct, display };
    })
    .filter((t): t is NonNullable<typeof t> => t !== null);

  // One Product per tier, priced from the live database row so the search listing can never disagree with checkout.
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@graph': tiers.map(({ dbProduct, display }) => ({
      '@type': 'Product',
      name: display.name,
      description: display.tagline,
      brand: { '@type': 'Brand', name: 'The 3 Dimensions' },
      offers: {
        '@type': 'Offer',
        price: (dbProduct.priceCents / 100).toFixed(2),
        priceCurrency: 'USD',
        availability: REPORTS_OPEN ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        url: `${SITE}/pricing`,
      },
    })),
  };

  return (
    <>
      <Nav />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd).replace(/</g, '\\u003c') }} />
      <main id="main" tabIndex={-1} style={{ position: 'relative', zIndex: 1 }}>
        <div style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: 'clamp(56px,9vh,120px) clamp(20px,4vw,40px) clamp(80px,10vh,140px)',
        }}>

          <hr className="t3d-triad-rule" aria-hidden style={{ marginBottom: 'clamp(32px,5vh,48px)', maxWidth: 680 }} />

          {/* ── Page header ──────────────────────────────────────────────── */}
          <div style={{ maxWidth: 680, marginBottom: 'clamp(48px,7vh,80px)' }}>
            <p className="t3d-label" style={{ color: 'var(--parchment-40)', marginBottom: 16 }}>
              Pricing: three ways in
            </p>
            <h1 style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontStyle: 'italic',
              fontSize: 'clamp(32px,5vw,52px)',
              fontWeight: 400,
              color: 'var(--parchment)',
              lineHeight: 1.15,
              marginBottom: 20,
            }}>
              Choose your depth.
            </h1>
            <p className="t3d-body" style={{ fontSize: 16 }}>
              Every tier is built from your exact birth data — the Vehicle, the Road,
              and the Stoplight, read at the depth you want. Start with the entry
              point, go deeper on your own terms, or get the complete framework
              from the start.
            </p>
          </div>

          {/* ── Tier cards ───────────────────────────────────────────────── */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
            gap: 'clamp(20px,3vw,28px)',
            alignItems: 'stretch',
          }}>
            {tiers.map(({ dbProduct, display }) => (
              <div
                key={display.slug}
                className="t3d-card t3d-framed"
                style={{
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  padding: 'clamp(28px,3.5vw,36px)',
                  ...(display.featured
                    ? {
                        borderColor: 'var(--amber)',
                        borderWidth: 1.5,
                        background: 'var(--amber-wash)',
                      }
                    : {}),
                }}
              >
                {display.featured && (
                  <span style={{
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: 13,
                    fontWeight: 600,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    color: 'var(--base)',
                    background: 'var(--amber)',
                    position: 'absolute',
                    top: -15,
                    left: 'clamp(28px,3.5vw,36px)',
                    padding: '5px 12px',
                  }}>
                    Most Complete
                  </span>
                )}

                {/* What you are buying: real pages from this report, made for an invented person. */}
                <Image
                  src={`/report-pages/tier-${display.slug}.webp`}
                  alt={`Pages from the ${display.name}`}
                  width={900}
                  height={651}
                  sizes="(max-width: 767px) 86vw, 340px"
                  style={{ width: '100%', height: 'auto', marginBottom: 24 }}
                />

                <p className="t3d-label" style={{
                  color: display.featured ? 'var(--amber)' : 'var(--parchment-40)',
                  marginBottom: 14,
                }}>
                  {display.eyebrow}
                </p>

                <h2 style={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: 'clamp(24px,2.6vw,30px)',
                  fontWeight: 400,
                  color: 'var(--parchment)',
                  marginBottom: 12,
                }}>
                  {dbProduct.name}
                </h2>

                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 18 }}>
                  <span style={{
                    fontFamily: "'Playfair Display', Georgia, serif",
                    fontSize: 'clamp(32px,4vw,40px)',
                    fontWeight: 400,
                    color: display.featured ? 'var(--amber)' : 'var(--parchment)',
                  }}>
                    ${Math.round(dbProduct.priceCents / 100)}
                  </span>
                  <span className="t3d-label" style={{ color: 'var(--parchment-40)' }}>
                    one-time
                  </span>
                </div>

                <p className="t3d-body" style={{ fontSize: 16, marginBottom: 26 }}>
                  {display.tagline}
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 0, marginBottom: 28, flex: 1 }}>
                  {display.includes.map((item, i) => (
                    <div key={item.label} style={{
                      display: 'flex',
                      gap: 12,
                      alignItems: 'flex-start',
                      padding: '11px 0',
                      borderBottom: i < display.includes.length - 1 ? '1px solid var(--card-border)' : 'none',
                    }}>
                      <span className="t3d-label" style={{ color: 'var(--parchment-40)', flexShrink: 0, width: 92, lineHeight: '24px' }}>
                        {item.label}
                      </span>
                      <span className="t3d-body" style={{ fontSize: 15, lineHeight: 1.6, margin: 0 }}>
                        {item.text}
                      </span>
                    </div>
                  ))}
                </div>

                {REPORTS_OPEN ? (
                  <Link
                    href={`/?product=${display.slug}#calculator`}
                    className="t3d-cta"
                    style={{
                      marginTop: 'auto',
                      width: '100%',
                      padding: '16px 12px',
                      ...(display.featured
                        ? { background: 'var(--amber)', borderColor: 'var(--amber)', color: 'var(--base)' }
                        : {}),
                    }}
                  >
                    {display.ctaLabel}
                  </Link>
                ) : (
                  <ComingSoon link />
                )}
              </div>
            ))}
          </div>

          <p className="t3d-body" style={{ fontSize: 15, maxWidth: 680, margin: 'clamp(28px,4vh,40px) 0 0' }}>
            {AI_NOTE} See the{' '}
            <Link href="/privacy" style={{ color: 'inherit', textDecoration: 'underline', textUnderlineOffset: 4 }}>privacy policy</Link>.
          </p>

          {/* ── Which one is right for you ──────────────────────────────── */}
          <section
            aria-labelledby="choose-heading"
            style={{ marginTop: 'clamp(56px,7vh,80px)', paddingTop: 'clamp(32px,4vh,44px)', borderTop: '1px solid var(--card-border)', maxWidth: 680 }}
          >
            <h2 id="choose-heading" className="t3d-h2" style={{ fontSize: 'clamp(22px,3vw,28px)', marginBottom: 20 }}>
              Which one is right for you?
            </h2>
            <dl style={{ display: 'grid', gap: 18, margin: 0 }}>
              <div>
                <dt style={{ color: 'var(--parchment)', fontWeight: 500 }}>New to all of this</dt>
                <dd className="t3d-body" style={{ margin: 0 }}>Start with the Base Report. It covers all three systems in a clear first read.</dd>
              </div>
              <div>
                <dt style={{ color: 'var(--parchment)', fontWeight: 500 }}>Want the full detail</dt>
                <dd className="t3d-body" style={{ margin: 0 }}>The Advanced Report goes through every gate, every Pinnacle and your live transits.</dd>
              </div>
              <div>
                <dt style={{ color: 'var(--parchment)', fontWeight: 500 }}>Want both, in one download</dt>
                <dd className="t3d-body" style={{ margin: 0 }}>The Sovereign Report is the Base and Advanced Reports together.</dd>
              </div>
            </dl>
            <p className="t3d-body" style={{ fontSize: 15, marginTop: 24 }}>
              Already have the Base Report? The Advanced Report completes it into
              the full Sovereign Report for $33 — the same $44 total either way,
              whether you buy everything now or go deeper later.
            </p>
          </section>

        </div>
      </main>
      <Footer />
    </>
  );
}
