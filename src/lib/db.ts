import Dexie, { Table } from 'dexie';

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  storeIds: string[];
  createdAt: number;
}

export interface Store {
  id: string; name: string; slug: string; description: string; category: string;
  logo: string; currency: string; language: 'uz' | 'ru' | 'en'; template: string;
  theme: { primary: string; secondary: string; accent: string };
  createdAt: number; updatedAt: number; status: 'draft' | 'preview' | 'archived';
}

export interface ProductVariant {
  id: string; name: string; price?: number; inventory: number; sku: string;
}

export interface Product {
  id: string; storeId: string;
  name: { uz: string; ru: string; en: string };
  slug: string;
  description: { uz: string; ru: string; en: string };
  price: number; compareAtPrice?: number; cost?: number;
  images: string[]; categoryId?: string; tags: string[];
  status: 'draft' | 'active' | 'hidden' | 'archived';
  variants: ProductVariant[];
  inventory: number; minStock: number; sku: string; createdAt: number;
}

export interface Category {
  id: string; storeId: string;
  name: { uz: string; ru: string; en: string };
  slug: string; parentId?: string;
}

export interface Collection {
  id: string; storeId: string;
  name: { uz: string; ru: string; en: string };
  slug: string; productIds: string[]; type: 'manual' | 'rule';
}

export type OrderStatus = 'new' | 'confirmed' | 'processing' | 'packed' | 'shipped' | 'delivered' | 'completed' | 'cancelled' | 'returned';

export interface OrderItem {
  productId: string; variantId?: string; quantity: number;
  price: number; name: string; image: string;
}

export interface Order {
  id: string; storeId: string; orderNumber: string;
  customerName: string; customerPhone: string; items: OrderItem[];
  subtotal: number; discount: number; shipping: number; total: number;
  promoCode?: string; shippingMethod: string; paymentMethod: string;
  status: OrderStatus; paymentStatus: 'unpaid' | 'paid' | 'refunded';
  notes: string; createdAt: number; updatedAt: number;
}

export interface CartItem {
  id: string; storeId: string; productId: string; variantId?: string;
  quantity: number; price: number; name: string; image: string;
}

export interface StorefrontSection {
  id: string; storeId: string; type: string; order: number;
  visible: boolean; settings: Record<string, any>;
}

export interface Promotion {
  id: string; storeId: string; code: string; name: string;
  type: 'percentage' | 'fixed' | 'free-shipping';
  value: number; minOrder?: number; maxUses?: number; uses: number;
  startDate: number; endDate: number; active: boolean;
}

export interface ShippingMethod {
  id: string; storeId: string; name: string; price: number;
  estimatedDays: string; minOrder?: number; active: boolean;
}

export interface MediaAsset {
  id: string; storeId: string; blob: Blob; mimeType: string;
  size: number; name: string; createdAt: number;
}

export interface Customer {
  id: string; storeId: string; name: string; phone: string;
  email?: string; notes?: string; tags: string[];
  createdAt: number; lastOrderAt?: number;
}

class MiniShopDB extends Dexie {
  users!: Table<User>;
  stores!: Table<Store>;
  products!: Table<Product>;
  categories!: Table<Category>;
  collections!: Table<Collection>;
  orders!: Table<Order>;
  cartItems!: Table<CartItem>;
  sections!: Table<StorefrontSection>;
  promotions!: Table<Promotion>;
  shippingMethods!: Table<ShippingMethod>;
  media!: Table<MediaAsset>;
  customers!: Table<Customer>;

  constructor() {
    super('MiniShopDB');
    this.version(2).stores({
      users: 'id, email',
      stores: 'id, slug, status',
      products: 'id, storeId, status, categoryId, slug',
      categories: 'id, storeId, parentId',
      collections: 'id, storeId',
      orders: 'id, storeId, orderNumber, status, createdAt',
      cartItems: 'id, storeId, productId',
      sections: 'id, storeId, type, order',
      promotions: 'id, storeId, code',
      shippingMethods: 'id, storeId',
      media: 'id, storeId, createdAt',
      customers: 'id, storeId, phone',
    });
  }
}

export const db = new MiniShopDB();
