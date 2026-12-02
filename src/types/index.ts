// Types for Jewelry Packaging E-Commerce Store

export interface Category {
  id: string;
  name: string;
  slug: string;
  image_url: string;
  created_at?: string;
}

export interface ProductColor {
  id?: string;
  product_id?: string;
  color_name: string;
  hex_code: string;
  image_url: string;
  is_available: boolean;
}

export interface PriceTier {
  id?: string;
  product_id?: string;
  min_quantity: number;
  unit_price: number;
}

export type StockStatus = 'available' | 'out_of_stock';

export interface Product {
  id: string;
  category_id: string;
  name: string;
  description: string;
  base_price: number;
  has_tiered_pricing: boolean;
  is_active: boolean;
  stock_status: StockStatus;
  created_at?: string;
  category?: Category;
  colors: ProductColor[];
  price_tiers: PriceTier[];
}

export interface WilayaShipping {
  id: number;
  name_ar: string;
  home_delivery_price: number;
  desk_delivery_price: number;
  is_active: boolean;
}

export type DeliveryType = 'home' | 'desk';
export type OrderStatus = 'new' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem {
  id?: string;
  order_id?: string;
  product_id: string;
  product_name: string;
  selected_color_name: string;
  selected_color_hex?: string;
  selected_color_image?: string;
  quantity: number;
  applied_unit_price: number;
  line_total: number;
}

export interface Order {
  id?: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  wilaya_id: number;
  wilaya_name?: string;
  commune: string;
  delivery_type: DeliveryType;
  subtotal: number;
  shipping_cost: number;
  total_amount: number;
  status: OrderStatus;
  notes?: string;
  created_at?: string;
  items?: OrderItem[];
}

export interface CartItem {
  product: Product;
  selectedColor: ProductColor;
  quantity: number;
  appliedUnitPrice: number;
  lineTotal: number;
}
