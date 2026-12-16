import { API_URL, configError } from '@/config';
import { REQUEST_TIMEOUT_MS } from '@/constants';
import { cookieHeader } from '@/lib/cookie';
import { getSession } from './session';

export type ApiErrorKind = 'network' | 'timeout' | 'config' | 'http' | 'parse';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly kind: ApiErrorKind,
  ) {
    super(message);
    this.name = 'ApiError';
  }
  get isUnauthorized(): boolean {
    return this.status === 401;
  }
}

export const NETWORK_MESSAGE = 'Cannot reach the server. Check your connection and try again.';

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface RequestOptions {
  method?: Method;
  body?: unknown;
  signal?: AbortSignal;
  timeoutMs?: number;
  /** A 401 here means "wrong password", not "session expired". */
  skipUnauthorizedHandler?: boolean;
}

export interface ApiResult<T> {
  data: T;
  headers: Headers;
}

let onUnauthorized: (() => void) | null = null;
export const setUnauthorizedHandler = (fn: (() => void) | null): void => {
  onUnauthorized = fn;
};

export async function requestWithMeta<T>(path: string, options: RequestOptions = {}): Promise<ApiResult<T>> {
  if (configError) throw new ApiError(configError, 0, 'config');

  const session = getSession();
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (session.kind === 'token') headers.Cookie = cookieHeader(session.token);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? REQUEST_TIMEOUT_MS);
  options.signal?.addEventListener('abort', () => controller.abort());

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      // Token mode sends its own Cookie header, so the OS cookie store must stay out of it.
      credentials: session.kind === 'token' ? 'omit' : 'include',
      signal: controller.signal,
    });
  } catch {
    if (options.signal?.aborted) throw new ApiError('Request cancelled', 0, 'network');
    if (controller.signal.aborted) {
      throw new ApiError('The server took too long to respond. Please try again.', 0, 'timeout');
    }
    throw new ApiError(NETWORK_MESSAGE, 0, 'network');
  } finally {
    clearTimeout(timer);
  }

  const json = (await res.json().catch(() => null)) as { success?: boolean; data?: T; message?: string } | null;

  if (!res.ok) {
    if (res.status === 401 && !options.skipUnauthorizedHandler) onUnauthorized?.();
    const message =
      res.status >= 500
        ? 'The server had a problem. Please try again in a moment.'
        : (json?.message ?? 'Something went wrong. Please try again.');
    throw new ApiError(message, res.status, 'http');
  }
  if (!json || json.success !== true) throw new ApiError('The server sent an unexpected response.', res.status, 'parse');
  return { data: json.data as T, headers: res.headers };
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  return (await requestWithMeta<T>(path, options)).data;
}

export const errorMessage = (err: unknown): string =>
  err instanceof ApiError ? err.message : 'Something went wrong. Please try again.';
