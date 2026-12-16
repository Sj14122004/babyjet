import { z } from 'zod';

export const addressSchema = z.object({
  label: z.string().trim().min(1, 'Choose a label').max(20, 'Label is too long'),
  line1: z.string().trim().min(5, 'Enter house number and street').max(120, 'Address line is too long'),
  landmark: z.string().trim().max(80, 'Landmark is too long'),
  city: z.string().trim().min(2, 'Enter your city').max(50, 'City name is too long'),
  pincode: z.string().trim().regex(/^\d{6}$/, 'Enter a 6-digit PIN code'),
  phone: z
    .string()
    .trim()
    .refine((v) => v === '' || (v.length >= 7 && v.length <= 20), 'Phone number must be 7 to 20 characters'),
});

export type AddressForm = z.infer<typeof addressSchema>;
