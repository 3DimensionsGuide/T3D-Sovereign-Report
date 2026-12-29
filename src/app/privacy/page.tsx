import Nav from '@/components/navigation/Nav';
import { PRIVACY_EMAIL } from '@/lib/contact';
import Footer from '@/components/navigation/Footer';

export const metadata = {
  title: 'Privacy Policy',
  alternates: { canonical: '/privacy' },
  description: 'How T3D collects, uses, and protects your data on the website and in the app.',
};

const S = {
  wrap: { maxWidth: 760, margin: '0 auto', padding: 'clamp(28px,4vw,48px)' },
  h1:   { fontFamily: "'Playfair Display', Georgia, serif", fontSize: 'clamp(32px,5vw,48px)', fontWeight: 400, color: 'var(--parchment)', marginBottom: 8, lineHeight: 1.1 },
  meta: { fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: 'var(--parchment-40)', marginBottom: 48 },
  h2:   { fontFamily: "'Playfair Display', Georgia, serif", fontSize: 24, fontWeight: 400, color: 'var(--parchment)', marginTop: 44, marginBottom: 14 },
  p:    { fontFamily: "'DM Sans', sans-serif", fontSize: 15, lineHeight: 1.7, color: 'var(--parchment-70, rgba(245,245,243,0.75))', marginBottom: 16 },
  li:   { fontFamily: "'DM Sans', sans-serif", fontSize: 15, lineHeight: 1.7, color: 'var(--parchment-70, rgba(245,245,243,0.75))', marginBottom: 8 },
  link: { color: 'var(--emerald)' },
};

export default function PrivacyPage() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} style={{ paddingTop: 120, paddingBottom: 80 }}>
        <div style={S.wrap}>
          <h1 style={S.h1}>Privacy Policy</h1>
          <p style={S.meta}>Last updated: December 2026 · The 3 Dimensions (T3D) · 3dimensions.guide</p>

          <p style={S.p}>
            This policy explains what information T3D collects when you use the Sovereign
            Calculator, purchase a report, or use the T3D iPhone app, how that information
            is used, and how you can request its removal.
          </p>

          <h2 style={S.h2}>What We Collect</h2>
          <p style={S.p}>To generate your report, we collect:</p>
          <ul style={{ listStyle: 'disc', paddingLeft: 20, marginBottom: 16 }}>
            <li style={S.li}>Your first and last name (and middle name, if provided)</li>
            <li style={S.li}>Your email address, if you give us one. You can see your results without it</li>
            <li style={S.li}>Your date of birth, birth time, and birth location</li>
            <li style={S.li}>Payment information, processed directly by Stripe — we never see or store your card details ourselves</li>
            <li style={S.li}>Your internet address (IP address), used briefly to limit abuse. It is kept in short-lived counters that expire within an hour, and it is not linked to your chart</li>
          </ul>

          <h2 style={S.h2}>How You Found Us</h2>
          <p style={S.p}>
            When you first arrive, your browser records which link brought you here, so we can
            tell which of our posts and pages actually help people find T3D. This is kept in your
            own browser, not in a cookie, and it is two things only: any campaign tag that was
            already in the web address you clicked, and the <em>name</em> of the site that linked
            to you — <span style={{ whiteSpace: 'nowrap' }}>&ldquo;instagram.com&rdquo;</span>, not
            the page or anything you searched for. If you later create a chart, that is saved
            alongside it, once. It never changes afterwards, and it says nothing about you.
          </p>

          <h2 style={S.h2}>Website Analytics</h2>
          <p style={S.p}>
            We use PostHog to count how the website is used: pages opened, steps of the calculator
            finished, and purchases completed. It tells us whether a change made things better or
            worse, which is the only reason we run it.
          </p>
          <p style={S.p}>
            Once you have created a chart, those counts are tied to the ID number of your record
            in our database. They are never tied to your email address or your name, and no part
            of your chart is sent — not your birth date, time or place, and none of your results.
            If you read the site without creating a chart, no profile is created for you at all.
          </p>
          <p style={S.p}>
            The T3D iPhone app does not use PostHog. Its counts stay as they always were: totals
            per day with nobody attached to them.
          </p>

          <h2 style={S.h2}>In the T3D App</h2>
          <p style={S.p}>
            The app asks for the same details as the website. When you create or update your
            chart, they are saved on your phone and also sent to and saved on our server, so
            your readings can be calculated and shown. Each time you calculate a chart, a record
            of it is saved on our server.
          </p>
          <p style={S.p}>
            Some things stay on your phone only: your decision log and practice entries, your
            choice of date on the Today screen, and the saved details of another person if you
            use Decide Together or the relationship views.
          </p>
          <p style={S.p}>
            The app also keeps a simple daily count of which screens are opened, such as how many
            times Today was opened, and of a few moments, such as how many invites were sent. The
            count holds only the name of a screen or a moment and a number. It is not connected to your name, email, chart, phone or IP address, so it cannot be traced
            to you.
          </p>
          <p style={S.p}>
            If you open our website from a link on a card someone shared from the app, we add one
            to a daily count for that kind of card. This uses no cookies and keeps nothing about
            you.
          </p>
          <p style={S.p}>
            If the app or our server hits an error, a crash report may be sent to our error
            tracking provider, Sentry. It holds the type of error and where in the code it
            happened. We remove your name, email, birth details and chart from these reports
            before they are sent.
          </p>

          <h2 style={S.h2}>Another Person&apos;s Details</h2>
          <p style={S.p}>
            If you add another person in the app, you enter a name or nickname, their birth date,
            birth time (if known) and birth place. These details are saved only on your phone. They
            are sent to our server each time we need to calculate the reading, used for that
            calculation, and then discarded. We do not save them in our database and we do not
            write them to our logs. You can remove them from your phone at any time in the app.
            Please add someone only if you are comfortable doing so.
          </p>

          <h2 style={S.h2}>Invite Links</h2>
          <p style={S.p}>
            If you invite someone from the app, we make a link that works for 30 days. It stops
            working sooner if you delete your data. Anyone who opens the link can see your Type,
            Life Path and Sun sign, and your first name if you chose to show it.
          </p>
          <p style={S.p}>
            If they add their own birth details to compare, they also see how your two charts meet.
            That includes your Authority and some of your Centers, gates and planet connections. We
            never show them your birth date, birth time or birth place. We use their details for
            that reading only and do not save them, unless they go on to make a chart of their own.
          </p>

          <h2 style={S.h2}>How We Use It</h2>
          <p style={S.p}>
            Your birth data is used exclusively to calculate your Human Design, Numerology,
            and Astrology placements, and to generate your personalized synthesis paragraphs.
            Your name and email are used to deliver your report and, if you&apos;ve opted in,
            your free chart pages and occasional follow-up communication from T3D. In the app, your details are also used
            to show your readings, your daily view, and the relationship views.
          </p>
          <p style={S.p}>
            We do not sell your data. We do not share it with advertisers. We do not use it
            for any purpose beyond generating and delivering the product you purchased.
          </p>

          <h2 style={S.h2}>Third-Party Services We Use</h2>
          <p style={S.p}>
            A small number of trusted service providers process parts of your data on our
            behalf, strictly to run the service:
          </p>
          <ul style={{ listStyle: 'disc', paddingLeft: 20, marginBottom: 16 }}>
            <li style={S.li}><strong>Stripe</strong> — processes payment. We never receive or store your full card number.</li>
            <li style={S.li}><strong>Anthropic (Claude)</strong> — writes the personalized synthesis paragraphs in your report. It receives your calculated chart placements and numbers (for example your Human Design type and Life Path). It does not receive your name, email address, birth date, birth time or birth place.</li>
            <li style={S.li}><strong>GeoNames</strong> — receives the birth city and country you enter, and returns coordinates and time zone data needed for accurate calculations.</li>
            <li style={S.li}><strong>Google Maps (Places)</strong> — on the website calculator, suggests places as you type your birth city. This runs in your browser.</li>
            <li style={S.li}><strong>Resend</strong> — delivers the emails we send you, including your report.</li>
            <li style={S.li}><strong>Vercel</strong> — runs the website and the app&apos;s server.</li>
            <li style={S.li}><strong>Neon</strong> — hosts the database where your records are saved (servers in the US West region).</li>
            <li style={S.li}><strong>Upstash</strong> — holds the short-lived request counters described above.</li>
          </ul>
          <p style={S.p}>
            Each of these providers has its own privacy practices governing how they handle
            data passed to them for processing.
          </p>

          <h2 style={S.h2}>How Long We Keep It</h2>
          <p style={S.p}>
            Your birth data and calculated results are retained on our server so you can
            re-download your report, keep using the app, or request corrections (for example, if
            your birth time was uncertain and you later confirm it). They stay until you ask us
            to delete them. We do not retain payment card details — that is handled entirely by
            Stripe under their own retention practices. Data stored only on your phone stays
            there until you remove it in the app or delete the app.
          </p>

          <h2 style={S.h2}>Children</h2>
          <p style={S.p}>
            T3D is not directed to children under 13, and you must be at least 13 to use the
            website or the app. We do not knowingly collect personal information from anyone
            under 13. If you believe a child under 13 has given us their details, contact us
            and we will delete them promptly.
          </p>

          <h2 style={S.h2}>Your Rights</h2>
          <p style={S.p}>
            You can request a copy of the data we hold about you, or request that it be
            permanently deleted from our systems, at any time. This includes every chart record
            saved under your email address. In the T3D app, you can delete your data yourself
            at any time: open the My Chart tab, choose &ldquo;About &amp; your data&rdquo; and then
            &ldquo;Delete my data&rdquo;. If you bought a report, we keep the payment record
            without your personal details. For a copy of your data, or to delete it from the
            website, email:
          </p>
          <p style={S.p}>
            <a href={`mailto:${PRIVACY_EMAIL}`} style={S.link}>{PRIVACY_EMAIL}</a>
          </p>
          <p style={S.p}>
            We will respond to deletion requests within a reasonable timeframe and confirm
            once your data has been removed.
          </p>

          <h2 style={S.h2}>Cookies &amp; Analytics</h2>
          <p style={S.p}>
            We do not use advertising or tracking cookies, we do not sell your data, and nothing
            here follows you to other websites. We do run one analytics tool on the website —
            PostHog, described under <strong>Website Analytics</strong> above. It stores an
            identifier in your browser so that someone visiting twice is counted once rather than
            as two people. Our hosting provider also keeps standard server logs, such as your IP
            address and the pages requested, for security and reliability.
          </p>
          <p style={S.p}>
            The calculator does not keep your birth details or your chart in your browser. If you
            give us your email address, your browser keeps that on your own device (local
            storage) so it can be filled in for you next time. If you open
            a link shared from a T3D card, your browser also notes for the rest of that visit
            that it has been counted, and we count the visit anonymously. You can clear this
            any time in your browser settings.
          </p>

          <h2 style={S.h2}>Changes to This Policy</h2>
          <p style={S.p}>
            If this policy changes in a way that affects how your data is used, we will
            update the date at the top of this page. Continued use of the site after changes
            are posted constitutes acceptance of the updated policy.
          </p>

          <h2 style={S.h2}>Contact</h2>
          <p style={S.p}>
            Questions about this policy or your data can be sent to{' '}
            <a href={`mailto:${PRIVACY_EMAIL}`} style={S.link}>{PRIVACY_EMAIL}</a>.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
