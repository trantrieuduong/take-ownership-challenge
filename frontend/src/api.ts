import axios from "axios";

const api = axios.create({
  baseURL: "/api",
});

export interface Product {
  id: string;
  name: string;
  category: string;
  grade: string;
  battery: number | null;
  price: number;
  stock: number;
  image: string | null;
  description: string;
}

export interface Category {
  slug: string;
  name: string;
}

export interface Grade {
  code: string;
  name: string;
}

export interface OrderLine {
  id: number;
  order_id: string;
  product_id: string;
  product_name: string;
  unit_price: number;
  quantity: number;
}

export interface Order {
  id: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  customer_address: string;
  subtotal: number;
  shipping_fee: number;
  total: number;
  status: string;
  created_at: string;
  lines: OrderLine[];
}

export interface CreateOrderPayload {
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  customer_address: string;
  items: { product_id: string; quantity: number }[];
}

export interface CreateOrderResult {
  id: string;
  subtotal: number;
  shipping_fee: number;
  total: number;
  status: string;
}

// Products
export const getProducts = (params?: {
  search?: string;
  category?: string;
  grade?: string;
  sort?: string;
  order?: string;
}) => api.get<Product[]>("/products", { params }).then((r) => r.data);

export const getProduct = (id: string) =>
  api.get<Product>(`/products/${id}`).then((r) => r.data);

export const getCategories = () =>
  api.get<Category[]>("/products/categories").then((r) => r.data);

export const getGrades = () =>
  api.get<Grade[]>("/products/grades").then((r) => r.data);

export const createProduct = (data: Omit<Product, "id">) =>
  api.post<Product>("/products", data).then((r) => r.data);

export const updateProduct = (id: string, data: Partial<Product>) =>
  api.put<Product>(`/products/${id}`, data).then((r) => r.data);

export const deleteProduct = (id: string) =>
  api.delete(`/products/${id}`).then((r) => r.status === 200);

// Orders
export const getOrders = () =>
  api.get<Order[]>("/orders").then((r) => r.data);

export const getOrder = (id: string) =>
  api.get<Order>(`/orders/${id}`).then((r) => r.data);

export const updateOrderStatus = (id: string, status: string) =>
  api.patch<Order>(`/orders/${id}`, { status }).then((r) => r.data);

export const createOrder = (data: CreateOrderPayload) =>
  api.post<CreateOrderResult>("/orders", data).then((r) => r.data);

// Admin
export interface AdminOverview {
  total_products: number;
  out_of_stock: number;
  total_orders: number;
  orders_by_status: Record<string, number>;
  revenue: number;
}

export const getAdminOverview = () =>
  api.get<AdminOverview>("/admin/overview").then((r) => r.data);
