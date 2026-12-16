import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import * as cartLib from '@/lib/cart';
import type { CartItem, Product } from '@/types';
import { useAuth } from './AuthContext';

const KEY = 'nightpod.cart.v1';

interface CartValue {
  items: CartItem[];
  count: number;
  subtotal: number;
  add: (product: Product, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

const Ctx = createContext<CartValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const hydrated = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setItems(JSON.parse(raw) as CartItem[]);
      })
      .catch(() => undefined)
      .finally(() => {
        hydrated.current = true;
      });
  }, []);

  useEffect(() => {
    if (hydrated.current) AsyncStorage.setItem(KEY, JSON.stringify(items)).catch(() => undefined);
  }, [items]);

  // A shared phone must not leak one person's cart to the next sign-in.
  const userId = user?.id ?? null;
  useEffect(() => {
    if (userId === null && hydrated.current) setItems([]);
  }, [userId]);

  const add = useCallback((product: Product, quantity = 1) => setItems((cur) => cartLib.addItem(cur, product, quantity)), []);
  const setQuantity = useCallback((id: string, q: number) => setItems((cur) => cartLib.setQuantity(cur, id, q)), []);
  const remove = useCallback((id: string) => setItems((cur) => cartLib.removeItem(cur, id)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartValue>(
    () => ({ items, count: cartLib.cartCount(items), subtotal: cartLib.cartSubtotal(items), add, setQuantity, remove, clear }),
    [items, add, setQuantity, remove, clear],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart(): CartValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useCart must be used inside CartProvider');
  return v;
}
