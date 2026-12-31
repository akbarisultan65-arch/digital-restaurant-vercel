export type Lang = 'da' | 'ps' | 'en';

export type Station = 'kitchen' | 'canteen';

export type Localized = Record<Lang, string>;

export interface Restaurant {
  id: string;
  slug: string;
  name: Localized;
  slogan: Localized;
  logoUrl: string;
  phone: string;
  address: Localized;
  ownerEmail: string;
  ownerPassword: string;
  rating: number;
  status: 'active' | 'suspended';
  subscriptionActive: boolean;
  createdAt: string;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: Localized;
  description: Localized;
  price: number;
  category: Localized;
  imageUrl: string;
  available: boolean;
  station: Station;
}

export interface Table {
  id: string;
  restaurantId: string;
  number: number;
  seats: number;
}

export type OrderStatus = 'new' | 'preparing' | 'ready' | 'delivered' | 'cancelled';

export interface OrderLine {
  itemId: string;
  name: Localized;
  price: number;
  quantity: number;
  station: Station;
  imageUrl: string;
  note?: string;
}

export interface Order {
  id: string;
  restaurantId: string;
  tableNumber: number;
  lines: OrderLine[];
  note?: string;
  status: OrderStatus;
  createdAt: string;
  deliveredAt?: string;
}

export interface CartLine extends OrderLine {
  itemId: string;
}

export type Session =
  | { role: 'super-admin'; email: string }
  | { role: 'owner'; restaurantId: string; email: string }
  | null;
