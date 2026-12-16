import { isLowStock } from './lowStock';
import { countByStatus } from './orderRules';
import type { Order, OrderStatus, Product } from '@/types';

export interface Report {
  totalOrders: number;
  byStatus: Record<OrderStatus, number>;
  deliveredCount: number;
  deliveredValue: number;
  averageDeliveredValue: number;
  /** Delivered units per product name, highest first. */
  topProducts: { name: string; emoji: string; units: number }[];
  lowStock: Product[];
}

/** Everything here is derived from the orders and products the server returned. Nothing is stored or estimated. */
export function buildReport(orders: Order[], products: Product[]): Report {
  const delivered = orders.filter((o) => o.status === 'DELIVERED');
  const deliveredValue = delivered.reduce((sum, o) => sum + o.totalAmount, 0);

  const units = new Map<string, { name: string; emoji: string; units: number }>();
  for (const o of delivered) {
    for (const i of o.items) {
      const row = units.get(i.product) ?? { name: i.name, emoji: i.imageEmoji ?? '', units: 0 };
      row.units += i.quantity;
      units.set(i.product, row);
    }
  }

  return {
    totalOrders: orders.length,
    byStatus: countByStatus(orders),
    deliveredCount: delivered.length,
    deliveredValue,
    averageDeliveredValue: delivered.length ? Math.round(deliveredValue / delivered.length) : 0,
    topProducts: [...units.values()].sort((a, b) => b.units - a.units).slice(0, 5),
    lowStock: products.filter(isLowStock).sort((a, b) => a.stockQuantity - b.stockQuantity),
  };
}
