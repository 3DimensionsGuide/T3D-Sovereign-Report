import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { SOON_BUTTON, SOON_FREE, SOON_TITLE } from '../../src/lib/products/sales';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');

test('one switch decides whether reports are sold, and every place to buy reads it', () => {
  assert.match(read('src/lib/products/sales.ts'), /^export const REPORTS_OPEN: boolean = (true|false);$/m);
  for (const f of [
    'src/app/pricing/page.tsx',
    'src/components/calculator/ResultsDashboard.tsx',
    'src/app/checkout/page.tsx',
    'src/app/report/AdvancedReportUpsell.tsx',
    'src/app/api/stripe/create-payment-intent/route.ts',
  ]) assert.match(read(f), /import \{[^}]*REPORTS_OPEN[^}]*\} from '@\/lib\/products\/sales'/, f);
});

test('while closed the server itself refuses, before Stripe or the database is touched', () => {
  const route = read('src/app/api/stripe/create-payment-intent/route.ts');
  const refuse = route.search(/if \(!REPORTS_OPEN\) return NextResponse\.json\(.*status: 403/);
  assert.ok(refuse > 0 && refuse < route.indexOf('paymentIntents.create') && refuse < route.indexOf('await getProductBySlug('));
});

test('while closed the checkout page shows no form and never loads Stripe', () => {
  const page = read('src/app/checkout/page.tsx');
  assert.match(page, /if \(!REPORTS_OPEN\) return <ReportsClosed \/>/);
  assert.match(page, /REPORTS_OPEN \? loadStripe\(/);
  assert.match(page, /from '@stripe\/stripe-js\/pure'/);
});

test('a report already bought is never held back by the switch', () => {
  for (const f of ['src/app/api/stripe/webhook/route.ts', 'src/app/api/generate-report/route.ts', 'src/app/api/report-link/route.ts', 'src/app/report/ReportClient.tsx'])
    assert.doesNotMatch(read(f), /REPORTS_OPEN/, f);
});

test('the words Tyler approved', () => {
  assert.equal(SOON_BUTTON, 'COMING SOON');
  assert.equal(`${SOON_TITLE} ${SOON_FREE}`, 'Reports open soon. Your free chart is ready now.');
});
