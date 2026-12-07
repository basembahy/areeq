export type Role = 'SUPER_ADMIN' | 'ADMIN' | 'USER';

export type CategoryType =
  | 'OUD_ORIENTAL'
  | 'MEN'
  | 'WOMEN'
  | 'UNISEX'
  | 'GIFT_SETS';

export type PaymentMethod = 'INSTAPAY' | 'VODAFONE_CASH' | 'COD';

export type PaymentStatus =
  | 'PENDING_PAYMENT'
  | 'PAYMENT_SUBMITTED'
  | 'APPROVED'
  | 'REJECTED';

export type OrderStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED';

export interface UserSession {
  id: string;
  username: string;
  name: string;
  email: string;
  role: Role;
  permissions: string[];
  phone?: string;
  image?: string;
}

export interface Product {
  id: string;
  titleEn: string;
  titleAr: string;
  slug: string;
  subtitleEn?: string;
  subtitleAr?: string;
  descriptionEn: string;
  descriptionAr: string;
  category: CategoryType;
  concentration: string;
  volumeMl: number;
  topNotesEn: string;
  topNotesAr: string;
  heartNotesEn: string;
  heartNotesAr: string;
  baseNotesEn: string;
  baseNotesAr: string;
  imageUrls: string[];
  price: number;
  originalPrice?: number;
  stock: number;
  featured: boolean;
  isAvailable: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId?: string;
  productTitle: string;
  category: string;
  volumeMl: number;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  shippingCity: string;
  notes?: string;
  subtotalAmount: number;
  shippingFee: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentAccountUsed?: string;
  paymentStatus: PaymentStatus;
  paymentProofImage?: string;
  paymentSenderPhoneOrAccount?: string;
  adminNote?: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  items: OrderItem[];
}

export interface PaymentAccountItem {
  title: string;
  address?: string;
  number?: string;
  holderName?: string;
}

export interface SystemSettings {
  store_name_en: string;
  store_name_ar: string;
  instapay_accounts: PaymentAccountItem[];
  vodafone_cash_numbers: PaymentAccountItem[];
  cod_enabled: boolean;
  shipping_fee: number;
  free_shipping_threshold: number;
  support_phone: string;
  support_whatsapp: string;
  facebook_url: string;
  instagram_url: string;
  store_address_en: string;
  store_address_ar: string;
  announcement_en: string;
  announcement_ar: string;
}

export interface CartItem {
  productId: string;
  product: Product;
  quantity: number;
}
