/**
 * T3D Root Layout — Design Polish · Surgical Upgrade
 * Fonts: Playfair Display (display) + DM Sans (body/UI)
 */
import type { Metadata, Viewport } from 'next';
import './globals.css';
import RefBeacon from '@/components/RefBeacon';

const SITE = process.env.NEXT_PUBLIC_APP_URL ?? 'https://3dimensions.guide';

export const metadata: Metadata = {
  title: {
    default: 'Free Human Design, Numerology & Astrology Calculator | The 3 Dimensions',
    template: '%s | The 3 Dimensions',
  },
  description:
    'Enter your birth details and see your Human Design Type, Life Path number and birth chart. T3D reads Human Design, Numerology and Astrology together, so you can decide with more clarity.',
  metadataBase: new URL(SITE),
  applicationName: 'The 3 Dimensions',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: 'The 3 Dimensions',
    title: 'The 3 Dimensions: your vehicle, your road, your timing',
    description:
      'Human Design, Numerology and Astrology, calculated from your birth details and read together. Free to start.',
    url: '/',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The 3 Dimensions: your vehicle, your road, your timing',
    description:
      'Human Design, Numerology and Astrology, calculated from your birth details and read together. Free to start.',
  },
};

// Plain facts about the site for search engines. Nothing here is a claim about results.
const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE}/#organization`,
      name: 'The 3 Dimensions',
      alternateName: 'T3D',
      url: SITE,
      logo: `${SITE}/logos/T3D_seal.png`,
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE}/#website`,
      url: SITE,
      name: 'The 3 Dimensions',
      description: 'Human Design, Numerology and Astrology, calculated from your birth details and read together.',
      publisher: { '@id': `${SITE}/#organization` },
      inLanguage: 'en',
    },
  ],
};

export const viewport: Viewport = {
  themeColor: '#0D0D0E',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* The two fonts every page opens with. The rest of the set waits until a page needs it (see globals.css). */}
        <link rel="preload" href="/fonts/web/dm-sans-latin-opsz-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/web/playfair-display-latin-wght-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body className="antialiased">
        <a href="#main" className="skip-link">Skip to main content</a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
        <RefBeacon />
        {children}
      </body>
    </html>
  );
}
