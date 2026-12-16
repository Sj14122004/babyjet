import { request } from '@/api/client';
import type { ProductPayload } from '@/schemas/product';
import type { Category, Product } from '@/types';

export interface ProductQuery {
  search?: string;
  category?: Category | '';
}

function toQuery(q: ProductQuery): string {
  const params: string[] = [];
  if (q.search?.trim()) params.push(`search=${encodeURIComponent(q.search.trim())}`);
  if (q.category) params.push(`category=${encodeURIComponent(q.category)}`);
  return params.length ? `?${params.join('&')}` : '';
}

export const listProducts = (q: ProductQuery = {}, signal?: AbortSignal): Promise<Product[]> =>
  request<Product[]>(`/products${toQuery(q)}`, { signal });

export const getProduct = (id: string, signal?: AbortSignal): Promise<Product> =>
  request<Product>(`/products/${id}`, { signal });

// Admin only (the backend enforces this).
export const listAllProducts = (q: ProductQuery = {}, signal?: AbortSignal): Promise<Product[]> =>
  request<Product[]>(`/products/admin/all${toQuery(q)}`, { signal });

export const createProduct = (payload: ProductPayload): Promise<Product> =>
  request<Product>('/products', { method: 'POST', body: payload });

export const updateProduct = (id: string, payload: Partial<ProductPayload> & { isActive?: boolean }): Promise<Product> =>
  request<Product>(`/products/${id}`, { method: 'PUT', body: payload });

export const deleteProduct = (id: string): Promise<null> => request<null>(`/products/${id}`, { method: 'DELETE' });
