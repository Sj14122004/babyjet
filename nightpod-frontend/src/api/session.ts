import * as SecureStore from './secureStore';

const KEY = 'nightpod.session';
/** Stored when the server's Set-Cookie header could not be read; the OS cookie store carries the session instead. */
const COOKIE_JAR = '__cookie_jar__';

export type SessionMode = { kind: 'none' } | { kind: 'token'; token: string } | { kind: 'cookieJar' };

let current: SessionMode = { kind: 'none' };

export const getSession = (): SessionMode => current;

export async function loadSession(): Promise<SessionMode> {
  try {
    const value = await SecureStore.getItemAsync(KEY);
    current = !value ? { kind: 'none' } : value === COOKIE_JAR ? { kind: 'cookieJar' } : { kind: 'token', token: value };
  } catch {
    current = { kind: 'none' };
  }
  return current;
}

export async function saveSession(token: string | null): Promise<void> {
  current = token ? { kind: 'token', token } : { kind: 'cookieJar' };
  await SecureStore.setItemAsync(KEY, token ?? COOKIE_JAR);
}

export async function clearSession(): Promise<void> {
  current = { kind: 'none' };
  try {
    await SecureStore.deleteItemAsync(KEY);
  } catch {
    // Nothing else to do: the in-memory session is already gone.
  }
}
