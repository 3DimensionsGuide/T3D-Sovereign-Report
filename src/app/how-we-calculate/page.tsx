import Link from 'next/link';
import Nav from '@/components/navigation/Nav';
import Footer from '@/components/navigation/Footer';
import { SUPPORT_EMAIL } from '@/lib/contact';
import { S } from '@/lib/contentStyles';

export const metadata = {
  title: 'How T3D Calculates Your Chart',
  alternates: { canonical: '/how-we-calculate' },
  description:
    'How T3D turns a birth date, time and place into a Human Design chart, a numerology profile and tropical and sidereal astrology charts: Swiss Ephemeris, Whole Sign houses, the Lahiri ayanamsha and Pythagorean numerology.',
};

export default function HowWeCalculatePage() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} style={{ paddingTop: 120, paddingBottom: 80 }}>
        <div style={S.wrap}>
          <h1 style={S.h1}>How T3D Calculates Your Chart</h1>
          <p style={S.meta}>Methods and sources · Last updated: December 2026</p>

          <p style={S.lead}>
            T3D turns your birth date, birth time and birth place into one exact moment, finds where the
            planets were at that moment using the Swiss Ephemeris, and then reads those positions through
            Human Design, numerology and astrology. The calculations are checkable. The meanings are
            interpretation, and we say so.
          </p>

          <h2 style={S.h2}>Step one: one exact moment</h2>
          <p style={S.p}>
            We look up your birth place to get its coordinates and time zone. We then convert your local
            birth time to universal time using that zone&apos;s historical rules, so a birth in 1987 uses the
            daylight saving rules in force in 1987, not today&apos;s.
          </p>
          <p style={S.p}>
            Two edge cases need a decision. When clocks went back, the same hour happened twice, and we
            use the earlier of the two moments. When clocks went forward, an hour never happened, and we
            shift the time forward by the length of the gap. If you leave your birth time out, the
            calculator uses noon. Your Sun sign and Life Path hold up, but treat your Rising sign, Moon and
            some Human Design details as approximate until you confirm the time.
          </p>

          <h2 style={S.h2}>Astrology: tropical and sidereal</h2>
          <ul style={{ listStyle: 'disc', paddingLeft: 22, marginBottom: 16 }}>
            <li style={S.li}>Planet positions come from the Swiss Ephemeris, a professional astronomy library.</li>
            <li style={S.li}>We calculate both a tropical and a sidereal chart. Sidereal positions use the Lahiri ayanamsha.</li>
            <li style={S.li}>Houses are Whole Sign, and the Ascendant and Midheaven are calculated from your birth place.</li>
            <li style={S.li}>The lunar nodes use the true node.</li>
          </ul>
          <p style={S.p}>
            Why the two zodiacs differ is explained in{' '}
            <Link href="/tropical-vs-sidereal" style={S.link}>tropical vs sidereal astrology</Link>.
          </p>

          <h2 style={S.h2}>Human Design</h2>
          <p style={S.p}>
            Your Personality activations come from the planets at your exact birth moment. Your Design
            activations come from the moment the Sun was 88 degrees of arc earlier, which is about 88 days
            before you were born. Each planetary position falls on one of 64 gates around a wheel that
            starts at 2 degrees of Aquarius, and each gate has six lines. Gates pair into 36 channels,
            channels connect the nine centers, and the defined centers and channels determine your Type,
            Authority and Profile.
          </p>

          <h2 style={S.h2}>Numerology</h2>
          <p style={S.p}>
            T3D uses the Pythagorean system, where the letters A to Z take the values 1 to 9 in order. Your
            Life Path, Personal Year, Pinnacles and Challenges come from your date of birth. Expression,
            Soul Urge, Personality, Hidden Passion and Karmic Lessons come from your full birth name and
            appear only if you provide it. Master numbers 11, 22 and 33 are kept at every stage instead of
            being reduced further.
          </p>

          <h2 style={S.h2}>What T3D does not claim</h2>
          <p style={S.p}>
            Planet positions, house cusps and number arithmetic are things you can verify. What they mean
            for a person is interpretation drawn from traditions that people use for reflection. T3D does
            not predict events, and it is not medical, psychological, legal or financial advice.
          </p>

          <h2 style={S.h2}>Check our work</h2>
          <p style={S.p}>
            You can compare your positions with astro.com or the Jovian Archive. If a number differs, the
            usual causes are an uncertain birth time, a different house system, or comparing a tropical
            chart with a sidereal one. If you still see a difference, write to{' '}
            <a href={`mailto:${SUPPORT_EMAIL}`} style={S.link}>{SUPPORT_EMAIL}</a> with your birth details
            and the chart you compared against.
          </p>

          <div style={S.divider} />
          <p style={S.p}>
            <Link href="/#calculator" className="t3d-cta" style={{ display: 'inline-flex', padding: '16px 36px' }}>
              CALCULATE MY PROFILE
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
