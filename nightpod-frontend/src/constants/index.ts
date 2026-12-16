import type { Category } from '@/types';

export const EMERGENCY_NUMBER = '112';

export const CATEGORY_OPTIONS: { value: Category | ''; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'formula', label: 'Formula' },
  { value: 'diapers', label: 'Diapers' },
  { value: 'wipes', label: 'Wipes' },
  { value: 'feeding', label: 'Feeding' },
  { value: 'colic', label: 'Colic' },
];

export const CATEGORY_VALUES: Category[] = ['formula', 'diapers', 'colic', 'feeding', 'wipes'];

export const categoryLabel = (c: Category): string =>
  CATEGORY_OPTIONS.find((o) => o.value === c)?.label ?? c;

export const ADDRESS_LABELS = ['Home', 'Work', 'Other'] as const;

/** How often open screens and the alert watcher re-check the backend. */
export const POLL_INTERVAL_MS = 45_000;
export const REQUEST_TIMEOUT_MS = 15_000;
/** Pictures and CVs can take a while on a slow connection. */
export const UPLOAD_TIMEOUT_MS = 90_000;
