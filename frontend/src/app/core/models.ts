export type Role = 'CLIENT' | 'ADMIN';
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export interface User {
  id: number;
  fullName: string;
  email: string;
  role: Role;
  phone: string | null;
  address: string | null;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  productCount: number;
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  alertThreshold: number;
  lowStock: boolean;
  imageUrl: string | null;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  active: boolean;
  createdAt: string;
}

export interface ProductPayload {
  sku: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  alertThreshold: number;
  imageUrl: string | null;
  categoryId: number;
  active: boolean;
}

export interface Page<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface CartItem {
  productId: number;
  sku: string;
  name: string;
  imageUrl: string | null;
  categoryName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  availableStock: number;
}

export interface Cart {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  shippingFee: number;
  total: number;
  freeShippingThreshold: number;
}

export interface OrderItem {
  productId: number | null;
  productName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: number;
  reference: string;
  status: OrderStatus;
  subtotal: number;
  shippingFee: number;
  total: number;
  recipientName: string;
  phone: string;
  shippingAddress: string;
  city: string;
  customerName: string;
  customerEmail: string;
  itemCount: number;
  items: OrderItem[];
  allowedNextStatuses: OrderStatus[];
  createdAt: string;
  updatedAt: string;
}

export interface CheckoutPayload {
  recipientName: string;
  phone: string;
  shippingAddress: string;
  city: string;
}

export interface Dashboard {
  totalProducts: number;
  totalCustomers: number;
  totalOrders: number;
  revenue: number;
  pendingOrders: number;
  lowStockCount: number;
  ordersByStatus: Record<OrderStatus, number>;
  recentOrders: Order[];
  lowStockProducts: Product[];
}

export interface ApiError {
  status: number;
  message: string;
  fieldErrors?: Record<string, string>;
}

export const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: 'En attente',
  CONFIRMED: 'Confirmée',
  SHIPPED: 'Expédiée',
  DELIVERED: 'Livrée',
  CANCELLED: 'Annulée',
};
