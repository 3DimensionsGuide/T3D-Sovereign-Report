import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Nav from '@/components/navigation/Nav';
import Footer from '@/components/navigation/Footer';

export const metadata: Metadata = { title: 'Page not found', robots: { index: false, follow: true } };

/** Shown for any address that does not exist. The amber lamp: slow down, this is not the way. */
export default function NotFound() {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="lost">
        <div>
          <h1 className="lost__title">This road does not go anywhere.</h1>
          <p className="lost__body">
            The page you asked for has moved or never existed. Check the address for a typing slip, or pick up the road from here.
          </p>
          <div className="lost__acts">
            <Link href="/#calculator" className="t3d-cta">CALCULATE MY PROFILE</Link>
            <Link href="/" className="t3d-ghost">Go to the home page</Link>
          </div>
        </div>
        <Image src="/glass/lamp-slow.webp" alt="" width={936} height={1032} sizes="380px" className="lost__art" priority />
      </main>
      <Footer />
    </>
  );
}
