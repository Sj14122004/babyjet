/** Indian digit grouping (12,34,567) without relying on Intl support in the JS engine. */
export function formatInr(amount: number): string {
  const negative = amount < 0;
  const [whole = '0', fraction] = Math.abs(amount).toFixed(2).split('.');
  const last3 = whole.slice(-3);
  const rest = whole.slice(0, -3);
  const grouped = rest ? `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${last3}` : last3;
  const decimals = fraction && fraction !== '00' ? `.${fraction}` : '';
  return `${negative ? '-' : ''}₹${grouped}${decimals}`;
}
