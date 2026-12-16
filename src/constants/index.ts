import type { Category } from '@/types';

export const EMERGENCY_NUMBER = '112';

export const CATEGORY_OPTIONS: { value: Category | ''; label: string; emoji: string }[] = [
  { value: '', label: 'All', emoji: '🧺' },
  { value: 'formula', label: 'Formula', emoji: '🍼' },
  { value: 'diapers', label: 'Diapers', emoji: '👶' },
  { value: 'wipes', label: 'Wipes', emoji: '🧻' },
  { value: 'feeding', label: 'Feeding', emoji: '🥣' },
  { value: 'colic', label: 'Colic', emoji: '💧' },
];

export const CATEGORY_VALUES: Category[] = ['formula', 'diapers', 'colic', 'feeding', 'wipes'];

export const categoryLabel = (c: Category): string =>
  CATEGORY_OPTIONS.find((o) => o.value === c)?.label ?? c;

export const ADDRESS_LABELS = ['Home', 'Work', 'Other'] as const;

/** How often open screens and the alert watcher re-check the backend. */
export const POLL_INTERVAL_MS = 45_000;
export const REQUEST_TIMEOUT_MS = 15_000;
