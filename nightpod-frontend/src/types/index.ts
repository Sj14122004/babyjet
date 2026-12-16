// Mirrors the response shapes of the existing BabyJet backend (ricoz/backend).
// 'editor' looks after the website content only. 'delivery' is reserved and has no tools yet.
export type Role = 'parent' | 'admin' | 'editor' | 'delivery';

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'DISPATCHED'
  | 'DELIVERED'
  | 'REJECTED'
  | 'CANCELLED';

export type Fulfillment = 'delivery' | 'pickup';
export type Category = 'formula' | 'diapers' | 'colic' | 'feeding' | 'wipes';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  category: Category;
  price: number;
  stockQuantity: number;
  /** "/media/<id>" of an uploaded photo, or empty. */
  image?: string;
  ageSuitability: string;
  warnings: string;
  expiryDate?: string;
  isActive: boolean;
}

export interface OrderItem {
  product: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderCustomer {
  _id: string;
  name: string;
  email: string;
  phone?: string;
}

export interface StatusEntry {
  status: OrderStatus;
  note?: string;
  at: string;
}

export interface Order {
  _id: string;
  user: string | OrderCustomer;
  items: OrderItem[];
  status: OrderStatus;
  fulfillment: Fulfillment;
  deliveryAddress: string;
  contactPhone: string;
  notes: string;
  totalAmount: number;
  statusHistory: StatusEntry[];
  createdAt: string;
  updatedAt?: string;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image?: string;
  category?: Category;
  stock: number;
  quantity: number;
}

export interface SavedAddress {
  id: string;
  label: string;
  line1: string;
  landmark: string;
  city: string;
  pincode: string;
  phone: string;
  isDefault: boolean;
}
