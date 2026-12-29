import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Nav from '@/components/navigation/Nav';
import Footer from '@/components/navigation/Footer';
import { S } from '@/lib/contentStyles';
import { HD_TYPE_PAGES } from '@/lib/hdTypePages';
import { TYPE_CONTENT } from '@/lib/report/section3/hd-content';

const SITE = process.env.NEXT_PUBLIC_APP_URL ?? 'https://3dimensions.guide';

/** Only the types listed in HD_TYPE_PAGES exist; anything else is a 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(HD_TYPE_PAGES).map((type) => ({ type }));
}

type Props = { params: Promise<{ type: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { type } = await params;
  const page = HD_TYPE_PAGES[type];
  if (!page) return {};
  return {
    title: page.seoTitle,
    description: page.description,
    alternates: { canonical: `/human-design/${type}` },
  };
}

const H3 = { ...S.p, color: 'var(--parchment)', fontWeight: 500, marginBottom: 6 } as const;

export default async function HumanDesignTypePage({ params }: Props) {
  const { type } = await params;
  const page = HD_TYPE_PAGES[type];
  const content = page ? TYPE_CONTENT[page.typeKey] : undefined;
  if (!page || !content) notFound();

  const name = content.type;
  const notSelfPlural = content.notSelf.includes(' and ');
  const compareExists = Boolean(HD_TYPE_PAGES[page.compareWith.slug]);

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: page.seoTitle,
    description: page.description,
    dateModified: '2026-12-19',
    inLanguage: 'en',
    mainEntityOfPage: `${SITE}/human-design/${type}`,
    author: { '@id': `${SITE}/#organization` },
    publisher: { '@id': `${SITE}/#organization` },
  };

  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} style={{ paddingTop: 120, paddingBottom: 80 }}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd).replace(/</g, '\\u003c') }} />
        <div style={S.wrap}>
          <h1 style={S.h1}>Human Design {name}</h1>
          <p style={S.meta}>Strategy, signature and not-self · Last updated: December 2026</p>

          <p style={S.lead}>
            In Human Design, your Type is the first thing a chart tells you. A {name}&apos;s strategy is
            &ldquo;{content.strategy.toLowerCase()}&rdquo;. The feeling that says you are on track is{' '}
            {content.signature.toLowerCase()}. {notSelfPlural ? 'The feelings that say you are not are' : 'The feeling that says you are not is'}{' '}
            {content.notSelf.toLowerCase()}.
          </p>

          <h2 style={S.h2}>What a {name} is</h2>
          <p style={S.p}>{content.plain}</p>
          <p style={S.p}>{page.howDecided}</p>

          <h2 style={S.h2}>Strategy: {content.strategy}</h2>
          <p style={S.p}>{content.strategyPractice}</p>
          <p style={S.p}>
            Many {name}s decide through the Sacral, a gut response that says yes or no before the
            mind has reasoned. If your Emotional center is also defined, your authority is Emotional
            instead, which means giving a decision time. Your authority is read from your chart.
          </p>

          <h2 style={S.h2}>Signature and not-self</h2>
          <p style={S.p}>
            Human Design reads two feelings as a feedback signal. <strong>{content.signature}</strong>{' '}
            is the signal that you are living in line with your Type. <strong>{content.notSelf}</strong>{' '}
            {notSelfPlural ? 'are' : 'is'} the signal that you are not, and it usually means the strategy was bypassed.
          </p>

          <h2 style={S.h2}>You may recognise this when</h2>
          <ul style={{ listStyle: 'disc', paddingLeft: 22, marginBottom: 16 }}>
            {content.recognize.map((line) => (
              <li key={line} style={S.li}>{line}</li>
            ))}
          </ul>

          <h2 style={S.h2}>What to watch for</h2>
          <p style={S.p}>{content.watchFor}</p>

          <h2 style={S.h2}>Try this</h2>
          <p style={S.p}>{content.tryThis}</p>

          <h2 style={S.h2}>{name} or {page.compareWith.name}?</h2>
          <p style={S.p}>{page.compareWith.difference}</p>
          {compareExists ? (
            <p style={S.p}>
              Read about the{' '}
              <Link href={`/human-design/${page.compareWith.slug}`} style={S.link}>{page.compareWith.name}</Link>.
            </p>
          ) : null}

          <h2 style={S.h2}>Common questions</h2>
          <h3 style={H3}>How do I find out if I am a {name}?</h3>
          <p style={S.p}>
            Your Type comes from the exact date, time and place you were born. Without a birth time
            the chart is less certain, so use the time on your birth certificate if you can. T3D&apos;s
            free calculator shows your Type, Life Path and birth chart in about a minute.
          </p>
          <h3 style={H3}>Is Human Design scientific?</h3>
          <p style={S.p}>
            No. Human Design is a modern system, set down in 1987, that blends astrology, the I Ching,
            the chakra model and the Kabbalah. T3D treats it as an interpretive tradition for
            reflection. It does not predict events and is not medical, legal or financial advice.
          </p>

          <div style={S.divider} />

          <p style={S.p}>
            <Link href="/#calculator" className="t3d-cta" style={{ display: 'inline-flex', padding: '16px 36px' }}>
              CALCULATE MY PROFILE
            </Link>
          </p>
          <p style={S.p}>
            Curious how the chart is worked out? Read{' '}
            <Link href="/how-we-calculate" style={S.link}>how T3D calculates your chart</Link>.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
