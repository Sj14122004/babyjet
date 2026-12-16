import type { OrderStatus } from '@/types';

/**
 * UI-side copy of the backend's rules (ricoz/backend/src/utils/constants.js).
 * It only decides which buttons to show. The backend still enforces every rule.
 */
export const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: 'Waiting for confirmation',
  CONFIRMED: 'Confirmed',
  PREPARING: 'Packing',
  DISPATCHED: 'On the way',
  DELIVERED: 'Delivered',
  REJECTED: 'Not available',
  CANCELLED: 'Cancelled',
};

export const TRACK_STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'PENDING', label: 'Request sent' },
  { status: 'CONFIRMED', label: 'Stock confirmed' },
  { status: 'PREPARING', label: 'Packing' },
  { status: 'DISPATCHED', label: 'On the way' },
  { status: 'DELIVERED', label: 'Delivered' },
];

export const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ['CONFIRMED', 'REJECTED', 'CANCELLED'],
  CONFIRMED: ['PREPARING', 'CANCELLED'],
  PREPARING: ['DISPATCHED'],
  DISPATCHED: ['DELIVERED'],
  DELIVERED: [],
  REJECTED: [],
  CANCELLED: [],
};

export interface AdminAction {
  to: OrderStatus;
  label: string;
  tone: 'primary' | 'danger';
  /** Ask the admin for a note/reason first. */
  askNote: boolean;
}

export const ADMIN_ACTIONS: Partial<Record<OrderStatus, AdminAction[]>> = {
  PENDING: [
    { to: 'CONFIRMED', label: 'Confirm stock', tone: 'primary', askNote: false },
    { to: 'REJECTED', label: 'Reject request', tone: 'danger', askNote: true },
  ],
  CONFIRMED: [
    { to: 'PREPARING', label: 'Start preparing', tone: 'primary', askNote: false },
    { to: 'CANCELLED', label: 'Cancel and restock', tone: 'danger', askNote: true },
  ],
  PREPARING: [{ to: 'DISPATCHED', label: 'Record dispatch', tone: 'primary', askNote: false }],
  DISPATCHED: [{ to: 'DELIVERED', label: 'Mark delivered', tone: 'primary', askNote: false }],
};

export const canTransition = (from: OrderStatus, to: OrderStatus): boolean => TRANSITIONS[from].includes(to);
export const canParentCancel = (status: OrderStatus): boolean => status === 'PENDING';
export const isFinal = (status: OrderStatus): boolean => TRANSITIONS[status].length === 0;
export const isActiveOrder = (status: OrderStatus): boolean => !isFinal(status);

export function countByStatus<T extends { status: OrderStatus }>(orders: T[]): Record<OrderStatus, number> {
  const counts: Record<OrderStatus, number> = {
    PENDING: 0, CONFIRMED: 0, PREPARING: 0, DISPATCHED: 0, DELIVERED: 0, REJECTED: 0, CANCELLED: 0,
  };
  for (const o of orders) counts[o.status] += 1;
  return counts;
}
