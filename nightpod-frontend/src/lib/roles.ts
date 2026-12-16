import type { Role } from '@/types';

export const homeFor = (role: Role): '/parent' | '/admin' | '/admin/website' | '/delivery' =>
  role === 'admin' ? '/admin' : role === 'editor' ? '/admin/website' : role === 'delivery' ? '/delivery' : '/parent';

export const ROLE_LABEL: Record<Role, string> = {
  parent: 'Parent',
  admin: 'Shop admin',
  editor: 'Website editor',
  delivery: 'Delivery staff',
};

/** Roles the app understands. Anything else must not reach a role area. */
export const isKnownRole = (role: unknown): role is Role => role === 'parent' || role === 'admin' || role === 'editor' || role === 'delivery';

/**
 * Where a signed-out person goes from an app screen. Choosing "Sign out" leads to the home page
 * (phones have none and open the welcome screen). Everyone else is asked to sign in.
 */
export const signedOutHref = (state: object): '/' | '/auth/welcome' =>
  'byChoice' in state && state.byChoice ? '/' : '/auth/welcome';
