import { z } from 'zod';

const email = z.string().trim().toLowerCase().email('Enter a valid email address');
const optionalPhone = z
  .string()
  .trim()
  .refine((v) => v === '' || (v.length >= 7 && v.length <= 20), 'Phone number must be 7 to 20 characters');

// Limits mirror ricoz/backend/src/validators/auth.validator.js
export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password'),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter your full name').max(60, 'Name is too long'),
    email,
    phone: optionalPhone,
    password: z.string().min(6, 'Use at least 6 characters').max(100, 'Password is too long'),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });

export type LoginForm = z.infer<typeof loginSchema>;
export type RegisterForm = z.infer<typeof registerSchema>;
