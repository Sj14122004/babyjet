import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { normalizeDefaults } from '@/lib/address';
import type { SavedAddress } from '@/types';
import { useAuth } from './AuthContext';

/**
 * The backend has no address book, so addresses are saved on this device only and
 * the chosen one is sent as the order's delivery address text.
 */
interface AddressValue {
  addresses: SavedAddress[];
  loaded: boolean;
  defaultAddress: SavedAddress | undefined;
  save: (address: Omit<SavedAddress, 'id' | 'isDefault'> & { id?: string; makeDefault?: boolean }) => void;
  remove: (id: string) => void;
  setDefault: (id: string) => void;
}

const Ctx = createContext<AddressValue | null>(null);
const keyFor = (userId: string) => `nightpod.addresses.v1.${userId}`;

export function AddressProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  // Remember which user the loaded list belongs to, so switching accounts never shows the previous list.
  const [store, setStore] = useState<{ userId: string | null; addresses: SavedAddress[] }>({ userId: null, addresses: [] });
  const loaded = userId !== null && store.userId === userId;
  const addresses = useMemo(() => (loaded ? store.addresses : []), [loaded, store.addresses]);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    AsyncStorage.getItem(keyFor(userId))
      .then((raw) => (raw ? (JSON.parse(raw) as SavedAddress[]) : []))
      .catch(() => [] as SavedAddress[])
      .then((list) => {
        if (!cancelled) setStore({ userId, addresses: list });
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const commit = useCallback(
    (next: SavedAddress[]) => {
      setStore({ userId, addresses: next });
      if (userId) AsyncStorage.setItem(keyFor(userId), JSON.stringify(next)).catch(() => undefined);
    },
    [userId],
  );

  const save: AddressValue['save'] = useCallback(
    ({ id, makeDefault, ...fields }) => {
      const newId = id ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
      const exists = addresses.some((a) => a.id === newId);
      const entry: SavedAddress = { ...fields, id: newId, isDefault: false };
      const list = exists ? addresses.map((a) => (a.id === newId ? { ...entry, isDefault: a.isDefault } : a)) : [...addresses, entry];
      commit(normalizeDefaults(list, makeDefault ? newId : undefined));
    },
    [addresses, commit],
  );

  const remove = useCallback((id: string) => commit(normalizeDefaults(addresses.filter((a) => a.id !== id))), [addresses, commit]);
  const setDefault = useCallback((id: string) => commit(normalizeDefaults(addresses, id)), [addresses, commit]);

  const value = useMemo<AddressValue>(
    () => ({ addresses, loaded, defaultAddress: addresses.find((a) => a.isDefault), save, remove, setDefault }),
    [addresses, loaded, save, remove, setDefault],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAddresses(): AddressValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAddresses must be used inside AddressProvider');
  return v;
}
