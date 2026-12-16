import { request } from '@/api/client';
import type { Fulfillment, Order, OrderStatus } from '@/types';

export interface CreateOrderInput {
  items: { productId: string; quantity: number }[];
  deliveryAddress: string;
  contactPhone: string;
  fulfillment: Fulfillment;
  notes?: string;
}

export const createOrder = (input: CreateOrderInput): Promise<Order> =>
  request<Order>('/orders', { method: 'POST', body: input });

export const myOrders = (signal?: AbortSignal): Promise<Order[]> => request<Order[]>('/orders/mine', { signal });

export const getOrder = (id: string, signal?: AbortSignal): Promise<Order> =>
  request<Order>(`/orders/${id}`, { signal });

/** Parents can cancel only while a request is still PENDING. */
export const cancelOrder = (id: string): Promise<Order> => request<Order>(`/orders/${id}/cancel`, { method: 'PATCH' });

// Admin only (the backend enforces this).
export const allOrders = (status?: OrderStatus, signal?: AbortSignal): Promise<Order[]> =>
  request<Order[]>(`/orders${status ? `?status=${status}` : ''}`, { signal });

export const updateOrderStatus = (id: string, status: OrderStatus, note?: string): Promise<Order> =>
  request<Order>(`/orders/${id}/status`, { method: 'PATCH', body: { status, ...(note ? { note } : {}) } });
