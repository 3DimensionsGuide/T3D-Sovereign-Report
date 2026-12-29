/**
 * Whether the reports can be bought. This one line decides it for the whole website: the pricing page, the
 * results page, the checkout page, the offer after a purchase, and the server route that starts a payment.
 *
 * Closed since December 29, 2026 while a lawyer reviews the business. To open: change false to true, commit, push.
 * Reports already bought are not affected. Their download links, emails and Stripe notices keep working.
 */
export const REPORTS_OPEN: boolean = false;

export const SOON_BUTTON = 'COMING SOON';
export const SOON_TITLE  = 'Reports open soon.';
export const SOON_FREE   = 'Your free chart is ready now.';
