import { z } from 'zod';
import { CATEGORY_VALUES } from '@/constants';

// Limits mirror ricoz/backend/src/validators/product.validator.js
export const productFormSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80, 'Name is too long'),
  description: z.string().trim().min(5, 'Description must be at least 5 characters').max(600, 'Description is too long'),
  category: z.enum(CATEGORY_VALUES as [string, ...string[]], { error: 'Choose a category' }),
  price: z
    .string()
    .trim()
    .refine((v) => v !== '' && !Number.isNaN(Number(v)) && Number(v) >= 0, 'Enter a price of 0 or more'),
  stockQuantity: z
    .string()
    .trim()
    .refine((v) => /^\d+$/.test(v), 'Enter a whole number of 0 or more'),
  imageEmoji: z.string().trim().max(8, 'Use a single emoji'),
  ageSuitability: z.string().trim().max(80, 'Too long'),
  warnings: z.string().trim().max(400, 'Too long'),
  expiryDate: z
    .string()
    .trim()
    .refine((v) => v === '' || (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))), 'Use the format YYYY-MM-DD'),
});

export type ProductForm = z.infer<typeof productFormSchema>;

export interface ProductPayload {
  name: string;
  description: string;
  category: string;
  price: number;
  stockQuantity: number;
  imageEmoji?: string;
  ageSuitability?: string;
  warnings?: string;
  expiryDate?: string;
}

export function toProductPayload(form: ProductForm): ProductPayload {
  return {
    name: form.name,
    description: form.description,
    category: form.category,
    price: Number(form.price),
    stockQuantity: Number(form.stockQuantity),
    ...(form.imageEmoji ? { imageEmoji: form.imageEmoji } : {}),
    ageSuitability: form.ageSuitability,
    warnings: form.warnings,
    ...(form.expiryDate ? { expiryDate: form.expiryDate } : {}),
  };
}
