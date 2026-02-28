export interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
  category: string;
  image?: string;
  total_sold?: number;
}

export interface OrderItem {
  product_id: number;
  name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: number;
  customer_id?: number;
  customer_name?: string;
  total_amount: number;
  discount_amount?: number;
  coupon_code?: string;
  payment_method: string;
  status: 'Chờ xử lý' | 'Hoàn thành' | 'Đã hủy';
  created_at: string;
}

export interface Customer {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  created_at: string;
}

export interface Stats {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  salesByDay: { date: string; amount: number }[];
}
