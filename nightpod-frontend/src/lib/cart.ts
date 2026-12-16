import type { CartItem, Product } from '@/types';

/** The backend rejects more than 10 of one product per request. */
export const MAX_PER_ITEM = 10;

export const maxQuantityFor = (stock: number): number => Math.max(0, Math.min(stock, MAX_PER_ITEM));

export function clampQuantity(quantity: number, stock: number): number {
  return Math.max(1, Math.min(Math.floor(quantity), maxQuantityFor(stock) || 1));
}

export function addItem(items: CartItem[], product: Product, quantity: number): CartItem[] {
  if (product.stockQuantity < 1 || !product.isActive) return items;
  const existing = items.find((i) => i.productId === product._id);
  if (existing) {
    return items.map((i) =>
      i.productId === product._id
        ? { ...i, stock: product.stockQuantity, price: product.price, quantity: clampQuantity(i.quantity + quantity, product.stockQuantity) }
        : i,
    );
  }
  return [
    ...items,
    {
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.image ?? '',
      category: product.category,
      stock: product.stockQuantity,
      quantity: clampQuantity(quantity, product.stockQuantity),
    },
  ];
}

export function setQuantity(items: CartItem[], productId: string, quantity: number): CartItem[] {
  if (quantity < 1) return removeItem(items, productId);
  return items.map((i) => (i.productId === productId ? { ...i, quantity: clampQuantity(quantity, i.stock) } : i));
}

export const removeItem = (items: CartItem[], productId: string): CartItem[] =>
  items.filter((i) => i.productId !== productId);

export const cartCount = (items: CartItem[]): number => items.reduce((n, i) => n + i.quantity, 0);

/** Estimate only. The backend recalculates prices from the database. */
export const cartSubtotal = (items: CartItem[]): number => items.reduce((sum, i) => sum + i.price * i.quantity, 0);
