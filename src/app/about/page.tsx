import Link from 'next/link';
import Nav from '@/components/navigation/Nav';
import Footer from '@/components/navigation/Footer';
import { SUPPORT_EMAIL } from '@/lib/contact';
import { S } from '@/lib/contentStyles';

export const metadata = {
  title: 'About T3D',
  alternates: { canonical: '/about' },
  description:
    'The 3 Dimensions (T3D) reads Human Design, numerology and astrology together from your birth details: the Vehicle, the Road and the Stoplight. What it is, what it is not, and how to reach us.',
};

export default function AboutPage() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} style={{ paddingTop: 120, paddingBottom: 80 }}>
        <div style={S.wrap}>
          <h1 style={S.h1}>About The 3 Dimensions</h1>
          <p style={S.meta}>T3D · 3dimensions.guide</p>

          <p style={S.lead}>
            The 3 Dimensions (T3D) reads three systems together: Human Design, numerology and astrology.
            It calculates them from your birth date, time and place, and combines them into one guide.
          </p>

          <h2 style={S.h2}>The three dimensions</h2>
          <ul style={{ listStyle: 'disc', paddingLeft: 22, marginBottom: 16 }}>
            <li style={S.li}><strong>The Vehicle (Human Design)</strong> describes how you are built to make decisions.</li>
            <li style={S.li}><strong>The Road (numerology)</strong> describes the stretch of life you are moving through.</li>
            <li style={S.li}><strong>The Stoplight (astrology)</strong> describes the timing around you.</li>
          </ul>
          <p style={S.p}>
            The idea is simple: start with the Vehicle, check the Road, then watch the Stoplight.
          </p>

          <h2 style={S.h2}>What T3D is, and is not</h2>
          <p style={S.p}>
            T3D is a tool for reflection. It does not predict events and it is not medical, psychological,
            legal or financial advice. The decisions stay yours.
          </p>

          <h2 style={S.h2}>What is free and what is paid</h2>
          <p style={S.p}>
            The calculator is free and shows a first reading. The reports are one-time downloads at three
            depths, listed on the <Link href="/pricing" style={S.link}>pricing page</Link>. The iPhone app
            is being prepared for release.
          </p>

          <h2 style={S.h2}>How it works, and your privacy</h2>
          <p style={S.p}>
            Read <Link href="/how-we-calculate" style={S.link}>how T3D calculates your chart</Link> for the
            methods, and the <Link href="/privacy" style={S.link}>privacy policy</Link> for what we do with
            your information.
          </p>

          <h2 style={S.h2}>Contact</h2>
          <p style={S.p}>
            Questions, corrections and support:{' '}
            <a href={`mailto:${SUPPORT_EMAIL}`} style={S.link}>{SUPPORT_EMAIL}</a>. For data requests, follow
            the steps in the <Link href="/privacy" style={S.link}>privacy policy</Link>.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
