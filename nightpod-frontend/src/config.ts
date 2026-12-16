// Expo inlines EXPO_PUBLIC_* values at build time, so these must be read as literal
// `process.env.EXPO_PUBLIC_NAME` expressions. Nothing here is a secret.
const rawApiUrl = process.env.EXPO_PUBLIC_API_URL ?? '';

/**
 * The website is built with "/api" and reaches the backend through its own address (see vercel.json),
 * because browsers do not send the sign-in cookie to a different site. Phones have no page address,
 * so there "/api" stays as it is and is reported as a configuration error.
 */
export function resolveApiUrl(url: string, origin: string | undefined = globalThis.location?.origin): string {
  const clean = url.trim().replace(/\/+$/, '');
  return clean.startsWith('/') && origin ? `${origin}${clean}` : clean;
}

/**
 * During development the website and the backend run on the same computer. Its network address changes with
 * the Wi-Fi, so the browser uses the address the page itself was opened with.
 */
export function devApiUrl(url: string, host: string | undefined): string {
  return host ? url.replace(/^http:\/\/(?:192\.168|10|172)\.[\d.]+(?=[:/])/, `http://${host}`) : url;
}

export const API_URL = __DEV__ ? devApiUrl(resolveApiUrl(rawApiUrl), globalThis.location?.hostname) : resolveApiUrl(rawApiUrl);
export const SHOP_PHONE = (process.env.EXPO_PUBLIC_SHOP_PHONE ?? '').trim();
export const SUPPORT_PHONE = (process.env.EXPO_PUBLIC_SUPPORT_PHONE ?? '').trim();

/** Why the app cannot talk to the backend, or null when the configuration is usable. */
export function getConfigError(url: string = API_URL, isDev: boolean = __DEV__): string | null {
  if (!url) return 'The server address is not set. Set EXPO_PUBLIC_API_URL and rebuild the app.';
  if (url.includes('YOUR-BACKEND-URL')) return 'The server address is still a placeholder. Set EXPO_PUBLIC_API_URL to your backend and rebuild.';
  if (!/^https?:\/\//i.test(url)) return 'The server address must start with http:// or https://.';
  if (!isDev && !/^https:\/\//i.test(url)) return 'Release builds must use an https:// server address.';
  return null;
}

export const configError = getConfigError();
