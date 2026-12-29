import Link from 'next/link';
import { SOON_BUTTON, SOON_FREE, SOON_TITLE } from '@/lib/products/sales';

/** Stands where a buy button would be while the reports are closed. `link` leads to the calculator, for pages without the chart on them. */
export default function ComingSoon({ link = false }: { link?: boolean }) {
  return (
    <div className="soon">
      <p className="soon__label">{SOON_BUTTON}</p>
      <p className="soon__line">{SOON_TITLE} {link ? <Link href="/#calculator">{SOON_FREE}</Link> : SOON_FREE}</p>
    </div>
  );
}
