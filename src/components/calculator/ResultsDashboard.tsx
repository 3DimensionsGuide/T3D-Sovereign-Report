'use client';

/**
 * The free reading: three pictures in glass, a name and one line for each, then the values with what they mean.
 * The words come from the server (src/lib/app/resultSummary.ts). The report offer comes last.
 */

import { type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useT3DStore } from '@/store/useT3DStore';
import { PRODUCT_DISPLAY } from '@/lib/products/catalog';
import type { ResultRow } from '@/lib/app/resultSummary';
import EmailOptInConfirm from './EmailOptInConfirm';
import { GlassBody, GlassShape } from './GlassPicture';

type Lens = 'vehicle' | 'road' | 'stoplight';

const SYSTEM: Record<Lens, string> = {
  vehicle: 'The Vehicle, Human Design',
  road: 'The Road, Numerology',
  stoplight: 'The Stoplight, Astrology',
};

/** Each dimension has a shape as well as a color, so neither has to be told apart by color alone. */
function LensMark({ lens }: { lens: Lens }) {
  return (
    <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" className={`results__mark results__mark--${lens}`}>
      {lens === 'vehicle' && <path d="M6 0L12 6L6 12L0 6Z" />}
      {lens === 'road' && <path d="M6 1L12 11H0Z" />}
      {lens === 'stoplight' && <circle cx="6" cy="6" r="5.4" />}
    </svg>
  );
}

function Rows({ rows }: { rows: ResultRow[] }) {
  return (
    <dl className="results__rows">
      {rows.map((r) => (
        <div key={r.label}>
          <dt>{r.label}</dt>
          <dd className="results__value">{r.value}</dd>
          <dd className="results__about">{r.about}</dd>
        </div>
      ))}
    </dl>
  );
}

function Card({ lens, title, line, rows, picture }: { lens: Lens; title: string; line: string; rows: ResultRow[]; picture: ReactNode }) {
  return (
    <article className="results__card" aria-labelledby={`results-${lens}`}>
      {picture}
      <p className="results__system"><LensMark lens={lens} />{SYSTEM[lens]}</p>
      <h3 id={`results-${lens}`} className="results__name">{title}</h3>
      <p className="results__line">{line}</p>
      <Rows rows={rows} />
    </article>
  );
}

export default function ResultsDashboard() {
  const { results, reset, selectedProduct } = useT3DStore();
  if (!results) return null;
  const product = PRODUCT_DISPLAY[selectedProduct ?? 'sovereign-report'] ?? PRODUCT_DISPLAY['sovereign-report']!;
  const { vehicle, road, stoplight, timeNote } = results.summary;

  return (
    <div className="results">
      <header className="results__head">
        <h2 id="results-title" tabIndex={-1} className="results__title">{results.firstName}, this is your Triad.</h2>
        <p className="results__intro">
          Three readings from one birth moment: how you are built, the road you are on, and the sky you were born under.
        </p>
        {timeNote && <p className="results__note">{timeNote}</p>}
      </header>

      <div className="results__cards">
        <Card lens="vehicle" {...vehicle} picture={<GlassBody centers={vehicle.centers} channels={vehicle.channels} />} />
        <Card lens="road" {...road} picture={<GlassShape name={`n${road.number}`} />} />
        <Card lens="stoplight" {...stoplight} picture={<GlassShape name={stoplight.sign.toLowerCase()} />} />
      </div>

      <details className="results__more">
        <summary>
          More values from your chart
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 5.5L8 10.5L13 5.5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
        </summary>
        <div className="results__columns">
          {(['vehicle', 'road', 'stoplight'] as const).map((lens) => (
            <section key={lens} aria-label={SYSTEM[lens]}>
              <p className="results__system"><LensMark lens={lens} />{SYSTEM[lens]}</p>
              <Rows rows={results.summary[lens].more} />
            </section>
          ))}
        </div>
      </details>

      <EmailOptInConfirm />

      <section className="results__offer" aria-labelledby="results-offer">
        <div>
          <h3 id="results-offer" className="results__title">Your profile is just the surface.</h3>
          <p className="results__intro"><strong>{product.name}.</strong> {product.tagline}</p>
          <Link href={`/checkout?product=${product.slug}`} className="t3d-cta results__button">
            {product.ctaLabel}, {product.priceLabel}
          </Link>
          <p className="results__small">One-time purchase. Instant delivery. Built from your birth data.</p>
        </div>
        <Image src={`/report/tier-${product.slug}.webp`} alt={`Pages from the ${product.name}`} width={900} height={651} sizes="(min-width: 900px) 560px, 92vw" className="results__cover" />
      </section>

      <button type="button" onClick={reset} className="t3d-ghost results__button">Use different birth details</button>
    </div>
  );
}
