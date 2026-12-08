export type StockStatus = "in_stock" | "few_left" | "out_of_stock";

export type OrderStatus =
  | "new"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentMethod = "cod" | "bkash" | "nagad";

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  sortOrder: number;
  productCount?: number;
}

export interface ProductVariant {
  id: string;
  label: string;
  type: "size" | "color";
  priceOverrideTk?: number;
  stockStatus: StockStatus;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductImage {
  url: string;
  alt: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  seller: string;
  priceTk: number;
  compareAtPriceTk?: number;
  images: ProductImage[];
  shortDescription: string;
  specs: ProductSpec[];
  variants?: ProductVariant[];
  stockStatus: StockStatus;
  minOrderQty?: number;
  bulkPriceNote?: string;
  warrantyNote?: string;
  searchKeywords?: string[];
  isFeatured: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  image: string;
  variantId?: string;
  variantLabel?: string;
  unitPriceTk: number;
  quantity: number;
  minOrderQty: number;
}

export interface OrderItem {
  productId: string;
  slug: string;
  name: string;
  variantLabel?: string;
  unitPriceTk: number;
  quantity: number;
}

export interface Order {
  orderNumber: string;
  customerName: string;
  phone: string;
  areaId: string;
  areaLabel: string;
  deliveryAddress: string;
  paymentMethod: PaymentMethod;
  transactionId?: string;
  senderPhone?: string;
  orderNote?: string;
  items: OrderItem[];
  subtotalTk: number;
  deliveryFeeTk: number;
  totalTk: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface RestockAlert {
  id: string;
  productId: string;
  productName: string;
  phone: string;
  createdAt: string;
}
