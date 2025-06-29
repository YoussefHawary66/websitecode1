export interface Product {
  id: string
  name: string
  description: string
  price: number
  original_price?: number
  category: "shirts" | "sweatpants"
  images: string[]
  sizes: string[]
  colors: string[]
  in_stock: boolean
  stock_count: number
  rating: number
  review_count: number
  tags: string[]
  created_at: string
  updated_at: string
}

export interface CartItem {
  id: string
  name: string
  price: number
  image: string
  size: string | null
  color: string | null
  quantity: number
}

export interface WishlistItem {
  id: string
  name: string
  price: number
  image: string
}

export interface User {
  id: string
  email: string
  name: string
  role: "admin" | "customer"
}

export interface Review {
  id: string
  product_id: string
  user_id: string
  userName: string
  rating: number
  comment: string
  created_at: string
}

export interface Order {
  id: string
  userId?: string
  items: CartItem[]
  total: number
  status: "pending" | "processing" | "shipped" | "delivered"
  createdAt: string
  customerEmail: string
  customerName: string
  shippingAddress: string
  city: string
  state: string
  zipCode: string
  paymentMethod: "card" | "cod"
  notes?: string
}

export interface AnalyticsData {
  totalSales: number
  totalOrders: number
  topProducts: { productId: string; name: string; sales: number }[]
  revenueByMonth: { month: string; revenue: number }[]
}
