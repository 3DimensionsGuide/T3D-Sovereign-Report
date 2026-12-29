import Link from 'next/link';
import Nav from '@/components/navigation/Nav';
import Footer from '@/components/navigation/Footer';
import { S } from '@/lib/contentStyles';

const SITE = process.env.NEXT_PUBLIC_APP_URL ?? 'https://3dimensions.guide';

export const metadata = {
  title: 'Tropical vs Sidereal Astrology: Why Your Signs Can Differ',
  alternates: { canonical: '/tropical-vs-sidereal' },
  description:
    'Tropical and sidereal astrology measure the same sky from different starting points, about 24 degrees apart. Here is why your Sun, Moon and Rising can change sign, with a worked example.',
};

const ARTICLE_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: 'Tropical vs Sidereal Astrology: Why Your Signs Can Differ',
  description: 'Why tropical and sidereal astrology give different signs for the same birth moment, and how T3D reads both.',
  dateModified: '2026-12-19',
  inLanguage: 'en',
  mainEntityOfPage: `${SITE}/tropical-vs-sidereal`,
  author: { '@id': `${SITE}/#organization` },
  publisher: { '@id': `${SITE}/#organization` },
};

export default function TropicalVsSiderealPage() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} style={{ paddingTop: 120, paddingBottom: 80 }}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ARTICLE_JSON_LD).replace(/</g, '\\u003c') }} />
        <div style={S.wrap}>
          <h1 style={S.h1}>Tropical vs Sidereal Astrology</h1>
          <p style={S.meta}>Why your Sun, Moon and Rising can change sign · Last updated: December 2026</p>

          <p style={S.lead}>
            Tropical and sidereal astrology are two ways of measuring the same sky. Tropical measures the
            zodiac from the March equinox. Sidereal measures it from the fixed stars. Today the two
            starting points are about 24 degrees apart, so for roughly four in five birth dates the
            Sun lands in a different sign depending on which one you use.
          </p>

          <h2 style={S.h2}>Why the two systems differ</h2>
          <p style={S.p}>
            The Earth&apos;s axis wobbles slowly, a cycle of about twenty-six thousand years called
            precession. Because of it, the March equinox, where the tropical zodiac starts, drifts
            backward against the background stars. The tropical zodiac stays tied to the seasons. The
            sidereal zodiac stays tied to the stars. The gap between them is called the ayanamsha.
          </p>
          <p style={S.p}>
            Several ayanamshas are in use. T3D uses the Lahiri ayanamsha, the most widely used reference
            in Vedic astrology and the standard adopted in India.
          </p>

          <h2 style={S.h2}>A worked example</h2>
          <p style={S.p}>
            Say the Sun sits at 10 degrees of Taurus in a tropical chart. Taurus starts 30 degrees into
            the zodiac, so that is 40 degrees. Subtract an ayanamsha of about 24 degrees and you get
            16 degrees, which is about 16 degrees of Aries. The planet has not moved. Only the zodiac
            drawn around it has.
          </p>
          <p style={S.p}>
            This is also why a Sun in the last six or so degrees of a tropical sign usually stays in the
            same sign, while earlier degrees move back one sign.
          </p>

          <h2 style={S.h2}>Which one is right?</h2>
          <p style={S.p}>
            Neither is more real than the other. They are two coordinate systems placed over the same
            birth moment. Tropical tends to describe the pattern most people recognise in everyday
            life. Sidereal offers a second angle that is often adjacent to the first, not contradictory.
            T3D shows both and treats each as information, not a verdict.
          </p>

          <h2 style={S.h2}>What changes and what stays the same</h2>
          <ul style={{ listStyle: 'disc', paddingLeft: 22, marginBottom: 16 }}>
            <li style={S.li}>The actual positions of the planets are the same in both systems.</li>
            <li style={S.li}>The sign each planet falls in, and so the sign names in your chart, can change.</li>
            <li style={S.li}>Your Rising sign depends on your birth time. Without it, treat Rising and Moon placements as approximate in either system.</li>
            <li style={S.li}>T3D uses Whole Sign houses in both charts.</li>
          </ul>

          <h2 style={S.h2}>Common questions</h2>
          <h3 style={{ ...S.p, color: 'var(--parchment)', fontWeight: 500, marginBottom: 6 }}>Is my sun sign wrong?</h3>
          <p style={S.p}>
            No. Your tropical Sun sign is the one in most Western horoscopes. Your sidereal Sun sign is
            what Vedic astrology would use for the same moment. Both come from the same planet position.
          </p>
          <h3 style={{ ...S.p, color: 'var(--parchment)', fontWeight: 500, marginBottom: 6 }}>Does Human Design use tropical or sidereal?</h3>
          <p style={S.p}>
            Human Design places its 64 gates on a wheel that starts at 2 degrees of Aquarius, and it uses
            the planets&apos; positions at your birth and about 88 days before it. T3D calculates this
            separately from the astrology charts.
          </p>
          <h3 style={{ ...S.p, color: 'var(--parchment)', fontWeight: 500, marginBottom: 6 }}>Can I see both charts for my birth details?</h3>
          <p style={S.p}>
            Yes. T3D&apos;s reports show your tropical and sidereal placements side by side, and the
            free calculator is the place to start.
          </p>

          <div style={S.divider} />

          <p style={S.p}>
            <Link href="/#calculator" className="t3d-cta" style={{ display: 'inline-flex', padding: '16px 36px' }}>
              CALCULATE MY PROFILE
            </Link>
          </p>
          <p style={S.p}>
            Want the full method? Read <Link href="/how-we-calculate" style={S.link}>how T3D calculates your chart</Link>.
            T3D is for reflection and is not medical, legal or financial advice.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
