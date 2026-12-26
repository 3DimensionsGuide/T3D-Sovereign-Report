/**
 * Decides, once per order, whether a "payment succeeded" notification should start delivery.
 *
 * Stripe can send the same notification more than once, sometimes seconds apart. Delivery
 * (generating the report, including the paid synthesis step, and emailing it) must run once.
 * Each claim is a single conditional UPDATE, so two notifications arriving together cannot both win:
 *
 *   first  — the order was pending or failed and this request marked it paid. Deliver.
 *   retry  — the order is paid but was never delivered, and the last attempt is over 15 minutes
 *            old. This request moved the attempt time forward, so it alone tries again.
 *   skip   — already paid and delivered, a recent attempt is still in flight, refunded, or missing.
 */
import { and, eq, inArray, isNull, lt } from 'drizzle-orm';
import { db } from '@/server/db';
import { orders } from '@/server/db/schema';
import { RETRY_AFTER_MS, type DeliveryClaim } from '@/server/orderDeliveryRule';

export { RETRY_AFTER_MS, decideDelivery, type DeliveryClaim } from '@/server/orderDeliveryRule';

export async function claimDelivery(orderId: number, now: Date = new Date()): Promise<DeliveryClaim> {
  const marked = await db.update(orders)
    .set({ status: 'paid', updatedAt: now })
    .where(and(eq(orders.id, orderId), inArray(orders.status, ['pending', 'failed'])))
    .returning({ id: orders.id });
  if (marked.length > 0) return 'first';

  const retried = await db.update(orders)
    .set({ updatedAt: now })
    .where(and(
      eq(orders.id, orderId),
      eq(orders.status, 'paid'),
      isNull(orders.deliveredAt),
      lt(orders.updatedAt, new Date(now.getTime() - RETRY_AFTER_MS)),
    ))
    .returning({ id: orders.id });
  return retried.length > 0 ? 'retry' : 'skip';
}
