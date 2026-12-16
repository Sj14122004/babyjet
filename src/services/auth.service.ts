import { request, requestWithMeta } from '@/api/client';
import { clearSession, saveSession } from '@/api/session';
import { extractTokenFromSetCookie } from '@/lib/cookie';
import type { User } from '@/types';

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

async function authenticate(path: string, body: unknown): Promise<User> {
  const { data, headers } = await requestWithMeta<User>(path, { method: 'POST', body, skipUnauthorizedHandler: true });
  // The backend only returns the session as a Set-Cookie header. Keep the token in secure storage;
  // if the header is not readable on this device, fall back to the OS cookie store.
  await saveSession(extractTokenFromSetCookie(headers.get('set-cookie')));
  return data;
}

export const login = (email: string, password: string): Promise<User> =>
  authenticate('/auth/login', { email, password });

export const register = (input: RegisterInput): Promise<User> => authenticate('/auth/register', input);

export const me = (): Promise<User> => request<User>('/auth/me', { skipUnauthorizedHandler: true });

export async function logout(): Promise<void> {
  try {
    await request<null>('/auth/logout', { method: 'POST', skipUnauthorizedHandler: true });
  } catch {
    // Even if the server cannot be reached, the local session is removed below.
  }
  await clearSession();
}
