/** Keeps digits and a leading +, so the value is safe to put in a tel: URL. */
export function sanitizePhone(raw: string): string {
  const trimmed = raw.trim();
  const plus = trimmed.startsWith('+') ? '+' : '';
  return plus + trimmed.replace(/\D/g, '');
}

export const isDialable = (raw: string | undefined | null): raw is string =>
  !!raw && sanitizePhone(raw).replace('+', '').length >= 3;
