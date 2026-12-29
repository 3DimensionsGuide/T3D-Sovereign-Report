/**
 * POST /api/stripe/create-payment-intent
 *
 * Creates a Stripe PaymentIntent for a product, looked up by slug (default
 * 'sovereign-report' so existing callers that don't send one yet keep
 * working). Also opens the `orders` row that ties the lead to the product
 * through this PaymentIntent, so the webhook has something to mark 'paid'
 * and the generation routes have something to check instead of the old
 * single `leads.reportPurchased` boolean.
 *
 * Returns the clientSecret needed to confirm payment client-side, plus the
 * product's name/price/description so the checkout page can render itself
 * generically instead of hardcoding one product's copy.
 */

import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { db } from '@/server/db';
import { leads, orders } from '@/server/db/schema';
import { eq } from 'drizzle-orm';
import { getProductBySlug } from '@/lib/products/queries';
import { REPORTS_OPEN, SOON_FREE, SOON_TITLE } from '@/lib/products/sales';
import { limitRequest } from '@/server/rateLimit';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-07-29.dahlia',
});

const DEFAULT_PRODUCT_SLUG = 'sovereign-report';

export async function POST(request: Request) {
  const limited = await limitRequest(request, 'checkout');
  if (limited) return limited;
  // The page has no payment form while the reports are closed. This keeps an old tab or a direct call from paying anyway.
  if (!REPORTS_OPEN) return NextResponse.json({ error: `${SOON_TITLE} ${SOON_FREE}` }, { status: 403 });
  try {
    const { leadId, productSlug } = await request.json() as {
      leadId:      number;
      productSlug?: string;
    };

    const slug = productSlug || DEFAULT_PRODUCT_SLUG;
    const product = await getProductBySlug(slug);

    if (!product || !product.active) {
      return NextResponse.json({ error: `Unknown or inactive product: ${slug}` }, { status: 404 });
    }

    // The report is emailed to the address on the lead, so nobody can be charged before there is one.
    const [lead] = Number.isInteger(leadId) ? await db.select({ email: leads.email }).from(leads).where(eq(leads.id, leadId)) : [];
    const email = lead?.email;
    if (!email) {
      return NextResponse.json({ error: 'Please add the email address your report should go to.' }, { status: 400 });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount:   product.priceCents,
      currency: 'usd',

      // Metadata ties the payment back to the lead and product in our DB.
      metadata: {
        leadId:      String(leadId),
        email,
        product:     product.name,
        productSlug: product.slug,
      },

      // Stripe sends a receipt email automatically when provided
      receipt_email: email,
      description:   `T3D ${product.name} — ${product.description}`,

      automatic_payment_methods: { enabled: true },
    });

    const [order] = await db.insert(orders).values({
      leadId,
      productId:             product.id,
      status:                'pending',
      stripePaymentIntentId: paymentIntent.id,
      amountCents:           product.priceCents,
    }).returning();

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      // Lets the client build a product-aware return_url (/report?orderId=...)
      // instead of falling back to the legacy leadId-only path, which always
      // resolves to the Sovereign Report regardless of what was purchased.
      orderId: order.id,
      product: {
        slug:        product.slug,
        name:        product.name,
        description: product.description,
        priceCents:  product.priceCents,
      },
    });

  } catch (error: unknown) {
    // Full detail (raw DB/Stripe error, query text, etc.) stays server-side —
    // it was previously forwarded verbatim to the client via error.message,
    // which meant a DB outage showed a raw SQL query string on the checkout
    // page. The client only ever gets this one generic, safe message.
    console.error('[Stripe] PaymentIntent creation failed:', error);
    return NextResponse.json(
      { error: "We couldn't set up checkout right now. Please try again in a moment." },
      { status: 500 },
    );
  }
}
