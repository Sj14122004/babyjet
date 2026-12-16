import { describe, expect, it } from 'vitest';
import { formatInr } from './money';
import { extractTokenFromSetCookie, cookieHeader } from './cookie';
import { isDialable, sanitizePhone } from './phone';
import { formatAddress, normalizeDefaults } from './address';
import { addItem, cartCount, cartSubtotal, clampQuantity, MAX_PER_ITEM, removeItem, setQuantity } from './cart';
import { ADMIN_ACTIONS, TRANSITIONS, canParentCancel, canTransition, countByStatus, isFinal } from './orderRules';
import { firstName, formatDateTime, pluralize, shortId } from './format';
import type { Order, OrderStatus, Product, SavedAddress } from '@/types';
import { homeFor, isKnownRole } from './roles';
import { diffOrders } from '@/notifications/diff';
import { buildReport } from './report';

const product = (over: Partial<Product> = {}): Product => ({
  _id: 'p1', name: 'Wipes', description: 'Soft wipes', category: 'wipes', price: 229,
  stockQuantity: 80, imageEmoji: '🧻', ageSuitability: '', warnings: '', isActive: true, ...over,
});

describe('formatInr', () => {
  it('uses Indian digit grouping', () => {
    expect(formatInr(0)).toBe('₹0');
    expect(formatInr(649)).toBe('₹649');
    expect(formatInr(1234)).toBe('₹1,234');
    expect(formatInr(123456)).toBe('₹1,23,456');
    expect(formatInr(12345678)).toBe('₹1,23,45,678');
  });
  it('shows paise only when present', () => {
    expect(formatInr(99.5)).toBe('₹99.50');
    expect(formatInr(100)).toBe('₹100');
  });
});

describe('session cookie parsing', () => {
  const jwt = 'eyJhbGciOiJIUzI1NiJ9.eyJpZCI6IjEifQ.sig-_nature';
  it('extracts the token from a typical Set-Cookie header', () => {
    const header = `token=${jwt}; Max-Age=604800; Path=/; Expires=Tue, 24 Nov 2026 09:00:00 GMT; HttpOnly; Secure; SameSite=None`;
    expect(extractTokenFromSetCookie(header)).toBe(jwt);
  });
  it('ignores the empty cookie sent on logout and missing headers', () => {
    expect(extractTokenFromSetCookie('token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT')).toBeNull();
    expect(extractTokenFromSetCookie(null)).toBeNull();
    expect(extractTokenFromSetCookie('')).toBeNull();
  });
  it('does not match cookies that merely end in "token"', () => {
    expect(extractTokenFromSetCookie('csrftoken=abc123; Path=/')).toBeNull();
  });
  it('builds the Cookie header the backend reads', () => {
    expect(cookieHeader('abc')).toBe('token=abc');
  });
});

describe('phone helpers', () => {
  it('keeps digits and a leading plus only', () => {
    expect(sanitizePhone(' +91 (90000) 00000 ')).toBe('+919000000000');
    expect(sanitizePhone('tel:123;rm -rf')).toBe('123');
  });
  it('knows when a number can be dialled', () => {
    expect(isDialable('112')).toBe(true);
    expect(isDialable('')).toBe(false);
    expect(isDialable(undefined)).toBe(false);
    expect(isDialable('ab')).toBe(false);
  });
});

describe('addresses', () => {
  const addr = (id: string, isDefault = false): SavedAddress => ({
    id, label: 'Home', line1: '12 MG Road', landmark: '', city: 'Noida', pincode: '201301', phone: '', isDefault,
  });
  it('joins the parts into the single string the backend wants', () => {
    expect(formatAddress(addr('a'))).toBe('12 MG Road, Noida 201301');
    expect(formatAddress({ ...addr('a'), landmark: 'Near park' })).toBe('12 MG Road, Near park, Noida 201301');
  });
  it('always leaves exactly one default', () => {
    expect(normalizeDefaults([addr('a'), addr('b')]).map((a) => a.isDefault)).toEqual([true, false]);
    expect(normalizeDefaults([addr('a', true), addr('b', true)]).filter((a) => a.isDefault)).toHaveLength(1);
    expect(normalizeDefaults([addr('a'), addr('b')], 'b').map((a) => a.isDefault)).toEqual([false, true]);
    expect(normalizeDefaults([])).toEqual([]);
  });
});

describe('cart', () => {
  it('adds, merges and totals', () => {
    let items = addItem([], product(), 2);
    items = addItem(items, product(), 1);
    expect(items).toHaveLength(1);
    expect(cartCount(items)).toBe(3);
    expect(cartSubtotal(items)).toBe(229 * 3);
  });
  it('never exceeds stock or the per-item limit of 10', () => {
    expect(clampQuantity(50, 80)).toBe(MAX_PER_ITEM);
    expect(clampQuantity(5, 3)).toBe(3);
    expect(clampQuantity(0, 3)).toBe(1);
    const items = addItem(addItem([], product({ stockQuantity: 4 }), 3), product({ stockQuantity: 4 }), 3);
    expect(items[0]?.quantity).toBe(4);
  });
  it('ignores out-of-stock and disabled products', () => {
    expect(addItem([], product({ stockQuantity: 0 }), 1)).toEqual([]);
    expect(addItem([], product({ isActive: false }), 1)).toEqual([]);
  });
  it('removes an item when the quantity drops below 1', () => {
    const items = addItem([], product(), 2);
    expect(setQuantity(items, 'p1', 0)).toEqual([]);
    expect(setQuantity(items, 'p1', 4)[0]?.quantity).toBe(4);
    expect(removeItem(items, 'p1')).toEqual([]);
  });
});

describe('order rules', () => {
  const all = Object.keys(TRANSITIONS) as OrderStatus[];
  it('matches the backend flow', () => {
    expect(canTransition('PENDING', 'CONFIRMED')).toBe(true);
    expect(canTransition('PENDING', 'DISPATCHED')).toBe(false);
    expect(canTransition('DELIVERED', 'CANCELLED')).toBe(false);
    expect(canTransition('PREPARING', 'CANCELLED')).toBe(false);
  });
  it('every admin action is a legal transition', () => {
    for (const [from, actions] of Object.entries(ADMIN_ACTIONS)) {
      for (const a of actions ?? []) expect(canTransition(from as OrderStatus, a.to), `${from}->${a.to}`).toBe(true);
    }
  });
  it('parents can only cancel pending requests', () => {
    for (const s of all) expect(canParentCancel(s)).toBe(s === 'PENDING');
  });
  it('final states have no way out', () => {
    expect(all.filter(isFinal).sort()).toEqual(['CANCELLED', 'DELIVERED', 'REJECTED']);
  });
  it('counts orders per status', () => {
    const c = countByStatus([{ status: 'PENDING' }, { status: 'PENDING' }, { status: 'DELIVERED' }] as { status: OrderStatus }[]);
    expect(c.PENDING).toBe(2);
    expect(c.DELIVERED).toBe(1);
    expect(c.CANCELLED).toBe(0);
  });
});

describe('format helpers', () => {
  it('shortens ids, names and counts', () => {
    expect(shortId('64f1a2b3c4d5e6f708192a3b')).toBe('192A3B');
    expect(firstName('  Asha  Rao ')).toBe('Asha');
    expect(pluralize(1, 'item')).toBe('1 item');
    expect(pluralize(3, 'item')).toBe('3 items');
  });
  it('formats dates and survives bad input', () => {
    expect(formatDateTime('not a date')).toBe('');
    expect(formatDateTime(new Date(2026, 10, 17, 21, 5).toISOString())).toBe('17 Nov, 9:05 PM');
  });
});

describe('role routing', () => {
  it('sends each role to its own area', () => {
    expect(homeFor('parent')).toBe('/parent');
    expect(homeFor('admin')).toBe('/admin');
    expect(homeFor('delivery')).toBe('/delivery');
  });
  it('rejects unknown roles', () => {
    expect(isKnownRole('admin')).toBe(true);
    expect(isKnownRole('superuser')).toBe(false);
    expect(isKnownRole(undefined)).toBe(false);
  });
});

describe('order alert diffing', () => {
  it('stays silent on the first check', () => {
    const r = diffOrders(null, [{ _id: 'a', status: 'PENDING' }]);
    expect(r.changed).toEqual([]);
    expect(r.added).toEqual([]);
    expect(r.next).toEqual({ a: 'PENDING' });
  });
  it('reports status changes and new orders', () => {
    const r = diffOrders({ a: 'PENDING', b: 'PENDING' }, [
      { _id: 'a', status: 'CONFIRMED' },
      { _id: 'b', status: 'PENDING' },
      { _id: 'c', status: 'PENDING' },
    ]);
    expect(r.changed).toEqual([{ id: 'a', status: 'CONFIRMED' }]);
    expect(r.added).toEqual(['c']);
  });
});

describe('admin report', () => {
  const order = (over: Partial<Order>): Order => ({
    _id: 'o', user: 'u', items: [], status: 'DELIVERED', fulfillment: 'delivery', deliveryAddress: 'x', contactPhone: '1',
    notes: '', totalAmount: 0, statusHistory: [], createdAt: '2026-11-17T00:00:00.000Z', ...over,
  });
  it('counts only delivered orders as sales', () => {
    const r = buildReport(
      [
        order({ _id: 'a', totalAmount: 600, items: [{ product: 'p1', name: 'Wipes', quantity: 2, unitPrice: 300 }] }),
        order({ _id: 'b', totalAmount: 200, items: [{ product: 'p1', name: 'Wipes', quantity: 1, unitPrice: 200 }, { product: 'p2', name: 'Gripe Water', quantity: 5, unitPrice: 0 }] }),
        order({ _id: 'c', status: 'CANCELLED', totalAmount: 999, items: [{ product: 'p3', name: 'Nope', quantity: 9, unitPrice: 111 }] }),
      ],
      [product({ _id: 'p1', stockQuantity: 2 }), product({ _id: 'p2', stockQuantity: 50 }), product({ _id: 'p4', stockQuantity: 1, isActive: false })],
    );
    expect(r.totalOrders).toBe(3);
    expect(r.deliveredCount).toBe(2);
    expect(r.deliveredValue).toBe(800);
    expect(r.averageDeliveredValue).toBe(400);
    expect(r.byStatus.CANCELLED).toBe(1);
    expect(r.topProducts.map((t) => [t.name, t.units])).toEqual([['Gripe Water', 5], ['Wipes', 3]]);
    expect(r.lowStock.map((p) => p._id)).toEqual(['p1']); // disabled products are not "low stock"
  });
  it('handles no orders', () => {
    const r = buildReport([], []);
    expect(r.totalOrders).toBe(0);
    expect(r.averageDeliveredValue).toBe(0);
    expect(r.topProducts).toEqual([]);
  });
});
