/**
 * The delivery rule from @/server/orderDelivery as a pure function, with no database import,
 * so it can be tested on its own. claimDelivery's two conditional UPDATEs follow the same rule.
 */
export const RETRY_AFTER_MS = 15 * 60 * 1000;

export type DeliveryClaim = 'first' | 'retry' | 'skip';

type OrderState = { status: string; deliveredAt: Date | null; updatedAt: Date };

/** first, retry or skip for one order, matching claimDelivery's two UPDATEs. */
export function decideDelivery(order: OrderState | null, now: Date): DeliveryClaim {
  if (!order) return 'skip';
  if (order.status === 'pending' || order.status === 'failed') return 'first';
  if (order.status === 'paid' && order.deliveredAt === null && now.getTime() - order.updatedAt.getTime() > RETRY_AFTER_MS) return 'retry';
  return 'skip';
}
