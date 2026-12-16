import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

// A stand-in for the real backend that copies its behaviour (ricoz/backend):
// - login returns { success, data: user } and ONLY sets the session as an httpOnly `token` cookie
// - protected routes read the `token` cookie and answer 401 { success:false, message } without it
const TOKEN = 'eyJhbGciOiJIUzI1NiJ9.eyJpZCI6IjEifQ.c2ln-_nature';
const seenCookies: (string | undefined)[] = [];

function handle(req: IncomingMessage, res: ServerResponse) {
  const json = (status: number, body: unknown, headers: Record<string, string> = {}) => {
    res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
    res.end(JSON.stringify(body));
  };
  seenCookies.push(req.headers.cookie);
  if (req.url === '/api/auth/login' && req.method === 'POST') {
    return json(200, { success: true, data: { id: '1', name: 'Demo Parent', email: 'parent@pod.com', role: 'parent' } }, {
      'Set-Cookie': `token=${TOKEN}; Max-Age=604800; Path=/; Expires=Tue, 24 Nov 2026 09:00:00 GMT; HttpOnly; SameSite=Lax`,
    });
  }
  if (req.url === '/api/orders/mine') {
    return req.headers.cookie === `token=${TOKEN}`
      ? json(200, { success: true, data: [] })
      : json(401, { success: false, message: 'Please log in to continue' });
  }
  if (req.url === '/api/boom') return json(500, { success: false, message: 'secret stack detail' });
  if (req.url === '/api/slow') return; // never answers -> client timeout
  if (req.url === '/api/garbage') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    return res.end('<html>proxy error</html>');
  }
  return json(404, { success: false, message: 'Route not found' });
}

const store = new Map<string, string>();
vi.mock('expo-secure-store', () => ({
  getItemAsync: async (k: string) => store.get(k) ?? null,
  setItemAsync: async (k: string, v: string) => void store.set(k, v),
  deleteItemAsync: async (k: string) => void store.delete(k),
}));

let server: Server;
let api: typeof import('./client');
let session: typeof import('./session');
let auth: typeof import('@/services/auth.service');

beforeAll(async () => {
  server = createServer(handle);
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  vi.stubGlobal('__DEV__', true);
  process.env.EXPO_PUBLIC_API_URL = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
  vi.resetModules();
  api = await import('./client');
  session = await import('./session');
  auth = await import('@/services/auth.service');
});

afterAll(() => {
  server.closeAllConnections();
  server.close();
});

beforeEach(async () => {
  seenCookies.length = 0;
  store.clear();
  await session.clearSession();
  api.setUnauthorizedHandler(null);
});

describe('transport against a backend-shaped server', () => {
  it('rejects protected calls before login with the backend message', async () => {
    await expect(api.request('/orders/mine')).rejects.toMatchObject({ status: 401, message: 'Please log in to continue' });
  });

  it('login stores the token from Set-Cookie and later calls send it as the Cookie header', async () => {
    const user = await auth.login('parent@pod.com', 'Parent@123');
    expect(user.role).toBe('parent');
    expect(session.getSession()).toEqual({ kind: 'token', token: TOKEN });
    expect(store.get('nightpod.session')).toBe(TOKEN);

    await expect(api.request('/orders/mine')).resolves.toEqual([]);
    expect(seenCookies.at(-1)).toBe(`token=${TOKEN}`);
  });

  it('restores the session from secure storage after an app restart', async () => {
    await auth.login('parent@pod.com', 'Parent@123');
    await session.clearSession();
    store.set('nightpod.session', TOKEN);
    await session.loadSession();
    await expect(api.request('/orders/mine')).resolves.toEqual([]);
  });

  it('calls the unauthorized handler on a 401, but not when asked to skip it (wrong password case)', async () => {
    const handler = vi.fn();
    api.setUnauthorizedHandler(handler);
    await expect(api.request('/orders/mine')).rejects.toBeInstanceOf(api.ApiError);
    expect(handler).toHaveBeenCalledTimes(1);
    await expect(api.request('/orders/mine', { skipUnauthorizedHandler: true })).rejects.toBeInstanceOf(api.ApiError);
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('hides server error details behind a friendly message', async () => {
    const err = await api.request('/boom').catch((e: unknown) => e);
    expect(err).toBeInstanceOf(api.ApiError);
    expect((err as Error).message).not.toContain('secret stack detail');
    expect((err as Error).message).toMatch(/server had a problem/i);
  });

  it('reports a non-JSON reply as an unexpected response', async () => {
    await expect(api.request('/garbage')).rejects.toMatchObject({ kind: 'parse', message: 'The server sent an unexpected response.' });
  });

  it('reports an unreachable server as a network error', async () => {
    vi.resetModules();
    process.env.EXPO_PUBLIC_API_URL = 'http://127.0.0.1:1/api';
    const offline = await import('./client');
    await expect(offline.request('/orders/mine')).rejects.toMatchObject({ kind: 'network', message: offline.NETWORK_MESSAGE });
  });

  it('refuses to run with a missing or placeholder server address', async () => {
    const { getConfigError } = await import('@/config');
    expect(getConfigError('', true)).toMatch(/not set/i);
    expect(getConfigError('https://YOUR-BACKEND-URL/api', false)).toMatch(/placeholder/i);
    expect(getConfigError('http://example.com/api', false)).toMatch(/https/i);
    expect(getConfigError('http://10.0.2.2:5000/api', true)).toBeNull();
    expect(getConfigError('https://nightpod.example.com/api', false)).toBeNull();
  });

  it('resolves a relative address against the page on the web only', async () => {
    const { getConfigError, resolveApiUrl } = await import('@/config');
    expect(resolveApiUrl('/api/', 'https://nightpod.example.com')).toBe('https://nightpod.example.com/api');
    expect(resolveApiUrl('https://api.example.com/api', 'https://nightpod.example.com')).toBe('https://api.example.com/api');
    expect(getConfigError(resolveApiUrl('/api', undefined), false)).toMatch(/https/i);
  });
});
