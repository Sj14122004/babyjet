import type { Role } from '@/types';

export const homeFor = (role: Role): '/parent' | '/admin' | '/delivery' =>
  role === 'admin' ? '/admin' : role === 'delivery' ? '/delivery' : '/parent';

export const ROLE_LABEL: Record<Role, string> = {
  parent: 'Parent',
  admin: 'Shop admin',
  delivery: 'Delivery staff',
};

/** Roles the app understands. Anything else must not reach a role area. */
export const isKnownRole = (role: unknown): role is Role => role === 'parent' || role === 'admin' || role === 'delivery';
