import { z } from 'zod';

// The same limits as nightpod-backend/src/routes/site.js, which checks everything again.
const person = {
  name: z.string().trim().min(2, 'Enter your name').max(80, 'Name is too long'),
  email: z.string().trim().max(200, 'Email is too long').regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address'),
  phone: z.string().trim().regex(/^(\+?[\d\s()-]{7,20})?$/, 'Enter a valid phone number, or leave it empty'),
};

export const contactSchema = z.object({
  ...person,
  topic: z.string().min(1, 'Choose what your message is about'),
  message: z.string().trim().min(10, 'Write at least 10 characters').max(3000, 'Use at most 3000 characters'),
});

export const applicationSchema = z.object({
  ...person,
  link: z.string().trim().max(300, 'Link is too long').regex(/^(https?:\/\/[^\s/]+\.\S+)?$/i, 'Start the link with https://'),
  message: z.string().trim().max(3000, 'Use at most 3000 characters'),
});
