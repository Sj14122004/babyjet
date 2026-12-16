import type { Product } from '@/types';

/** Operational threshold used only by the admin reports screen. */
export const LOW_STOCK_THRESHOLD = 5;

export const isLowStock = (p: Product): boolean => p.isActive && p.stockQuantity <= LOW_STOCK_THRESHOLD;
