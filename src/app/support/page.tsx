import type { ReactNode } from 'react';
import Link from 'next/link';
import Nav from '@/components/navigation/Nav';
import Footer from '@/components/navigation/Footer';
import { PRIVACY_EMAIL, SUPPORT_EMAIL } from '@/lib/contact';
import { S } from '@/lib/contentStyles';

export const metadata = {
  title: 'Support',
  alternates: { canonical: '/support' },
  description:
    'Help with the T3D iPhone app, your chart, your data and your report. Quick fixes you can do yourself, and how to reach us.',
};

/** Links on this page are ivory and underlined: the green used elsewhere is too dark for small text on this background. */
const link = { color: 'var(--parchment)', textDecoration: 'underline', textUnderlineOffset: 4 } as const;
const answer = { ...S.p, maxWidth: 640 } as const;
const steps = { listStyle: 'decimal', paddingLeft: 22, marginBottom: 16, maxWidth: 640 } as const;

/** One question. Built on <details>, so it opens from the keyboard and works without JavaScript. */
function Question({ q, children }: { q: string; children: ReactNode }) {
  return (
    <details className="faq-item" style={{ borderBottom: '1px solid var(--grid-line)' }}>
      <summary className="faq-summary">
        <h3 style={{ margin: 0, fontFamily: "'DM Sans', sans-serif", fontSize: 17, fontWeight: 500, lineHeight: 1.45, color: 'var(--parchment)' }}>{q}</h3>
        <span aria-hidden className="faq-mark" />
      </summary>
      <div style={{ paddingBottom: 12 }}>{children}</div>
    </details>
  );
}

function Group({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} style={{ scrollMarginTop: 96 }}>
      <h2 id={`${id}-title`} style={S.h2}>{title}</h2>
      <div style={{ borderTop: '1px solid var(--grid-line)' }}>{children}</div>
    </section>
  );
}

const SETTINGS = <strong>Birth details, reminder and settings</strong>;

export default function SupportPage() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} style={{ paddingTop: 120, paddingBottom: 80 }}>
        <div style={S.wrap}>
          <h1 style={{ ...S.h1, marginBottom: 24 }}>Support</h1>

          <p style={S.lead}>
            Email us and a person will read it. Tell us what you were doing, what you saw, and which
            iPhone or browser you use. A screenshot helps.
          </p>
          <p style={{ marginBottom: 16 }}>
            <a
              href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('T3D support')}`}
              style={{ ...link, display: 'inline-flex', alignItems: 'center', minHeight: 48, fontFamily: "'DM Sans', sans-serif", fontSize: 'clamp(18px,4.6vw,22px)', fontWeight: 500 }}
            >
              {SUPPORT_EMAIL}
            </a>
          </p>

          <Group id="app" title="The iPhone app">
            <Question q="Today will not load">
              <p style={answer}>
                T3D needs a connection to work out the day. Check your Wi-Fi or mobile data, then pull
                down on the screen to try again. Without a connection, the app shows your last saved copy
                when it has one.
              </p>
              <p style={answer}>If it still will not load, close the app fully, open it again, and email us if nothing changes.</p>
            </Question>

            <Question q="My chart looks wrong">
              <p style={answer}>
                Check your birth details first. A wrong time or city is the usual reason. In the app:
              </p>
              <ol style={steps}>
                <li style={S.li}>Open <strong>My Chart</strong>.</li>
                <li style={S.li}>Scroll down and open {SETTINGS}.</li>
                <li style={S.li}>Compare the date, time and place with what you know.</li>
                <li style={S.li}>Tap <strong>Edit birth details</strong> to change them.</li>
              </ol>
              <p style={answer}>
                If the details are right and another chart tool shows something different, read{' '}
                <Link href="/how-we-calculate" style={link}>how T3D calculates your chart</Link>. The two may
                use different methods. Still unsure? Send us both results.
              </p>
            </Question>

            <Question q="I do not know my birth time">
              <p style={answer}>
                You can still use T3D. We calculate from 12:00 noon and mark the parts that depend on the
                time as approximate. When you find your time, add it with <strong>Edit birth details</strong>{' '}
                in My Chart, under {SETTINGS}.
              </p>
            </Question>

            <Question q="My daily reminder does not arrive">
              <ol style={steps}>
                <li style={S.li}>In T3D, open <strong>My Chart</strong>, then {SETTINGS}, and check that <strong>Daily reminder</strong> is on.</li>
                <li style={S.li}>On your iPhone, open Settings, then Notifications, then T3D, and allow notifications.</li>
                <li style={S.li}>Check that a Focus or Do Not Disturb is not hiding it at that time.</li>
              </ol>
            </Question>

            <Question q="I am changing phones">
              <p style={answer}>
                Your decisions, check-ins and the people you added are saved only on your phone, so back
                them up before you switch.
              </p>
              <ol style={steps}>
                <li style={S.li}>On the old phone, open <strong>My Chart</strong>, then {SETTINGS}, then <strong>About &amp; your data</strong>.</li>
                <li style={S.li}>Tap <strong>Back up my data</strong> and save the text somewhere private.</li>
                <li style={S.li}>On the new phone, enter the same birth details.</li>
                <li style={S.li}>Go to the same screen, tap <strong>Restore from a backup</strong>, and paste the text.</li>
              </ol>
            </Question>

            <Question q="What does the app cost?">
              <p style={answer}>Every feature in the current version of the app is free. There is nothing to buy inside it.</p>
            </Question>
          </Group>

          <Group id="your-data" title="Your data">
            <Question q="How do I delete my data?">
              <p style={answer}>You can do it yourself in the app:</p>
              <ol style={steps}>
                <li style={S.li}>Open <strong>My Chart</strong>.</li>
                <li style={S.li}>Scroll down and open {SETTINGS}.</li>
                <li style={S.li}>Tap <strong>About &amp; your data</strong>.</li>
                <li style={S.li}>Tap <strong>Delete my data</strong>, then confirm.</li>
              </ol>
              <p style={answer}>
                This removes your details and chart from our server and clears everything T3D saved on
                your phone. It cannot be undone. If you bought a report, we keep the payment record
                without your personal details.
              </p>
              <p style={answer}>
                If you only used the website, write to{' '}
                <a href={`mailto:${PRIVACY_EMAIL}`} style={link}>{PRIVACY_EMAIL}</a> and we will delete it for you.
              </p>
            </Question>

            <Question q="What do you keep, and where?">
              <p style={answer}>
                Our server keeps your birth details, your chart, and your email if you gave one. Your
                decisions and check-ins stay on your phone and never reach us. The{' '}
                <Link href="/privacy" style={link}>privacy policy</Link> has the full list. For a copy of your
                data, write to <a href={`mailto:${PRIVACY_EMAIL}`} style={link}>{PRIVACY_EMAIL}</a>.
              </p>
            </Question>
          </Group>

          <Group id="reports" title="Reports from the website">
            <Question q="My report did not arrive">
              <p style={answer}>
                It goes to the email address on your order. Check your spam folder first. If it is not
                there, or the download link does not work, email us from that address and we will fix it
                or refund it.
              </p>
            </Question>

            <Question q="I entered a birth detail wrongly">
              <p style={answer}>
                Tell us the right details and the email address on your order. We will make the report
                again at no charge. For a birth time you found later, follow{' '}
                <Link href="/update-time" style={link}>these steps</Link>.
              </p>
            </Question>

            <Question q="Can I get a refund?">
              <p style={answer}>
                A person reads every request. Email us with the address on your order and what happened.
                The <Link href="/terms" style={link}>terms</Link> explain how we decide.
              </p>
            </Question>
          </Group>

          <p style={{ ...S.p, marginTop: 44 }}>
            T3D is for reflection and entertainment. It is not medical, psychological, legal or financial
            advice.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
