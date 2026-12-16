import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema } from './auth';
import { addressSchema } from './address';
import { checkoutSchema, requiredReasonSchema } from './checkout';
import { productFormSchema, toProductPayload } from './product';

const issues = (r: { success: boolean; error?: { issues: { path: PropertyKey[] }[] } }) =>
  r.success ? [] : (r.error?.issues.map((i) => String(i.path[0])) ?? []);

describe('auth schemas', () => {
  it('login needs a valid email and a password', () => {
    expect(loginSchema.safeParse({ email: 'a@b.co', password: 'x' }).success).toBe(true);
    expect(issues(loginSchema.safeParse({ email: 'nope', password: '' }))).toEqual(['email', 'password']);
  });
  it('register mirrors backend limits and checks confirmation', () => {
    const ok = { name: 'Asha Rao', email: 'ASHA@Example.com', phone: '', password: 'secret1', confirmPassword: 'secret1' };
    const parsed = registerSchema.parse(ok);
    expect(parsed.email).toBe('asha@example.com');
    expect(issues(registerSchema.safeParse({ ...ok, password: '12345', confirmPassword: '12345' }))).toEqual(['password']);
    expect(issues(registerSchema.safeParse({ ...ok, confirmPassword: 'other' }))).toEqual(['confirmPassword']);
    expect(issues(registerSchema.safeParse({ ...ok, phone: '12345' }))).toEqual(['phone']);
  });
});

describe('address schema', () => {
  const ok = { label: 'Home', line1: '12 MG Road', landmark: '', city: 'Noida', pincode: '201301', phone: '' };
  it('accepts a valid address', () => expect(addressSchema.safeParse(ok).success).toBe(true));
  it('requires a 6-digit PIN code', () => {
    expect(issues(addressSchema.safeParse({ ...ok, pincode: '2013' }))).toEqual(['pincode']);
    expect(issues(addressSchema.safeParse({ ...ok, pincode: 'abcdef' }))).toEqual(['pincode']);
  });
});

describe('checkout schema', () => {
  const ok = { fulfillment: 'delivery', deliveryAddress: '12 MG Road, Noida 201301', contactPhone: '9000000000', notes: '' };
  it('accepts a valid request', () => expect(checkoutSchema.safeParse(ok).success).toBe(true));
  it('mirrors the backend length limits', () => {
    expect(issues(checkoutSchema.safeParse({ ...ok, deliveryAddress: 'short' }))).toEqual(['deliveryAddress']);
    expect(issues(checkoutSchema.safeParse({ ...ok, contactPhone: '123' }))).toEqual(['contactPhone']);
    expect(issues(checkoutSchema.safeParse({ ...ok, notes: 'x'.repeat(301) }))).toEqual(['notes']);
    expect(issues(checkoutSchema.safeParse({ ...ok, fulfillment: 'drone' }))).toEqual(['fulfillment']);
  });
  it('demands a reason when rejecting', () => {
    expect(requiredReasonSchema.safeParse('  ').success).toBe(false);
    expect(requiredReasonSchema.safeParse('Out of stock').success).toBe(true);
  });
});

describe('product form', () => {
  const ok = {
    name: 'Gripe Water', description: 'Herbal gripe water', category: 'colic', price: '159', stockQuantity: '35',
    imageEmoji: '🌿', ageSuitability: '', warnings: '', expiryDate: '',
  };
  it('converts text inputs to the numbers the backend expects', () => {
    const payload = toProductPayload(productFormSchema.parse(ok));
    expect(payload.price).toBe(159);
    expect(payload.stockQuantity).toBe(35);
    expect('expiryDate' in payload).toBe(false);
  });
  it('rejects bad numbers, categories and dates', () => {
    expect(issues(productFormSchema.safeParse({ ...ok, price: '-1' }))).toEqual(['price']);
    expect(issues(productFormSchema.safeParse({ ...ok, price: 'abc' }))).toEqual(['price']);
    expect(issues(productFormSchema.safeParse({ ...ok, stockQuantity: '2.5' }))).toEqual(['stockQuantity']);
    expect(issues(productFormSchema.safeParse({ ...ok, category: 'toys' }))).toEqual(['category']);
    expect(issues(productFormSchema.safeParse({ ...ok, expiryDate: '12/2027' }))).toEqual(['expiryDate']);
    expect(productFormSchema.safeParse({ ...ok, expiryDate: '2027-12-31' }).success).toBe(true);
  });
});
