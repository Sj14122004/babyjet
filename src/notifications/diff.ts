import type { Order, OrderStatus } from '@/types';

/** Pure: which orders are new or changed since the last check. Exported for tests. */
export function diffOrders(
  previous: Record<string, OrderStatus> | null,
  orders: Pick<Order, '_id' | 'status'>[],
): { changed: { id: string; status: OrderStatus }[]; added: string[]; next: Record<string, OrderStatus> } {
  const next = Object.fromEntries(orders.map((o) => [o._id, o.status])) as Record<string, OrderStatus>;
  if (!previous) return { changed: [], added: [], next };
  return {
    changed: orders.filter((o) => previous[o._id] !== undefined && previous[o._id] !== o.status).map((o) => ({ id: o._id, status: o.status })),
    added: orders.filter((o) => previous[o._id] === undefined).map((o) => o._id),
    next,
  };
}
