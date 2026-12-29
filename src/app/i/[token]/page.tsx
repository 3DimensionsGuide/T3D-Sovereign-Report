import type { Metadata } from 'next';
import { eq } from 'drizzle-orm';
import { db } from '@/server/db';
import { leads } from '@/server/db/schema';
import { checkInviteToken } from '@/server/inviteLinks';
import Image from 'next/image';
import Link from 'next/link';
import Nav from '@/components/navigation/Nav';
import Footer from '@/components/navigation/Footer';
import { sunSignOf } from '@/lib/app/sunSign';
import LensMark, { type Lens } from '@/components/LensMark';

/** An invite is private to whoever holds the link, so it is never indexed and never cached. */
export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'You have been invited',
  robots: { index: false, follow: false },
};

const firstNameOf = (v: string): string | null => {
  const cleaned = v.replace(/[^\p{L}\p{M} '’-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 24);
  return cleaned || null;
};

async function loadInvite(token: string) {
  const check = checkInviteToken(token);
  if (!check.ok) return null;
  const rows = await db.select().from(leads).where(eq(leads.id, check.leadId)).limit(1);
  const lead = rows[0];
  if (!lead) return null;
  const results = lead.results as unknown as {
    humanDesign?: { type?: string };
    numerology?: { lifePath?: number };
  } | null;
  return {
    firstName: check.choices.showName ? firstNameOf(lead.firstName) : null,
    type: results?.humanDesign?.type ?? null,
    lifePath: results?.numerology?.lifePath ?? null,
    sunSign: sunSignOf(lead.results),
  };
}

function Fact({ lens, label, value }: { lens: Lens; label: string; value: string }) {
  return (
    <div>
      <span className="results__system"><LensMark lens={lens} />{label}</span>
      <span className="invite__value">{value}</span>
    </div>
  );
}

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const invite = await loadInvite(token);

  if (!invite) {
    return (
      <>
        <Nav />
        <main id="main" tabIndex={-1} className="lost">
          <div>
            <h1 className="lost__title">This invite is no longer available</h1>
            <p className="lost__body">
              Invites last 30 days, and they stop working if the person who sent them removes their data.
              Ask them for a new one, or start with your own chart.
            </p>
            <div className="lost__acts"><Link href="/#calculator" className="t3d-cta">Start with your own chart</Link></div>
          </div>
          <Image src="/glass/lamp-pause.webp" alt="" width={936} height={1032} sizes="380px" className="lost__art" priority />
        </main>
        <Footer />
      </>
    );
  }

  const who = invite.firstName ?? 'A friend';
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="invite">
        <h1 className="lost__title" style={{ fontSize: 'clamp(32px,6vw,46px)' }}>
          {who} invited you to see how your charts fit together
        </h1>
        <p className="lost__body">
          Open the invite in the T3D app. Add your birth date, time and place and you will see how the two of you decide, connect and move
          through time. You never need an account.
        </p>

        <div className="invite__facts">
          {invite.type ? <Fact lens="vehicle" label="The Vehicle" value={invite.type} /> : null}
          {invite.lifePath ? <Fact lens="road" label="The Road" value={`Life Path ${invite.lifePath}`} /> : null}
          {invite.sunSign ? <Fact lens="stoplight" label="The Stoplight" value={`Sun in ${invite.sunSign}`} /> : null}
        </div>

        <div className="lost__acts" style={{ marginTop: 0 }}>
          <a href={`t3d://invite/${token}`} className="t3d-cta">Open in the T3D app</a>
          <Link href="/" className="t3d-ghost">I do not have the app yet</Link>
        </div>

        <p className="results__small" style={{ marginTop: 28 }}>
          This page shows only a Type, Life Path and Sun sign. It never shows a birth date, time or place. Whatever you enter
          is used to build your view and is not saved.
        </p>
      </main>
      <Footer />
    </>
  );
}
