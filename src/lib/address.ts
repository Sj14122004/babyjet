import type { SavedAddress } from '@/types';

/** The backend takes one string (10-300 chars) for the delivery address. */
export function formatAddress(a: Pick<SavedAddress, 'line1' | 'landmark' | 'city' | 'pincode'>): string {
  return [a.line1.trim(), a.landmark.trim(), `${a.city.trim()} ${a.pincode.trim()}`.trim()]
    .filter(Boolean)
    .join(', ');
}

/** Exactly one default; the first address becomes default automatically. */
export function normalizeDefaults(addresses: SavedAddress[], preferredDefaultId?: string): SavedAddress[] {
  if (addresses.length === 0) return addresses;
  const chosen =
    addresses.find((a) => a.id === preferredDefaultId)?.id ??
    addresses.find((a) => a.isDefault)?.id ??
    addresses[0]!.id;
  return addresses.map((a) => ({ ...a, isDefault: a.id === chosen }));
}
