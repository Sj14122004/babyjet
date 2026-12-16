/**
 * The backend sends its session JWT only as `Set-Cookie: token=...` (httpOnly) and
 * reads it only from the `token` cookie. This pulls the token out of that header
 * so the app can keep it in secure storage.
 */
export function extractTokenFromSetCookie(header: string | null | undefined): string | null {
  if (!header) return null;
  const match = /(?:^|[\s,;])token=([A-Za-z0-9._-]+)/.exec(header);
  return match?.[1] ?? null;
}

export const cookieHeader = (token: string): string => `token=${token}`;
