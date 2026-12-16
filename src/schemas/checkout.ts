import { z } from 'zod';

// Limits mirror ricoz/backend/src/validators/order.validator.js
export const checkoutSchema = z.object({
  fulfillment: z.enum(['delivery', 'pickup']),
  deliveryAddress: z
    .string()
    .trim()
    .min(10, 'Address must be at least 10 characters')
    .max(300, 'Address must be 300 characters or fewer'),
  contactPhone: z.string().trim().min(7, 'Enter a phone number').max(20, 'Phone number is too long'),
  notes: z.string().trim().max(300, 'Notes must be 300 characters or fewer'),
});

export type CheckoutForm = z.infer<typeof checkoutSchema>;

export const noteSchema = z.string().trim().max(200, 'Keep the note under 200 characters');
export const requiredReasonSchema = z
  .string()
  .trim()
  .min(3, 'Please give a short reason')
  .max(200, 'Keep the reason under 200 characters');
