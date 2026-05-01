// ─────────────────────────────────────────
// Domain types (shared with the mock DB)
// ─────────────────────────────────────────

export type Restaurant = {
  id: string
  owner_id: string
  name: string
  slug: string
  description: string | null
  logo_url: string | null
  accent_color: string
  currency: string
  stripe_account_id: string | null
  is_active: boolean
  created_at: string
}

export type MenuCategory = {
  id: string
  restaurant_id: string
  name: string
  sort_order: number
  created_at: string
}

export type MenuItem = {
  id: string
  restaurant_id: string
  category_id: string | null
  name: string
  description: string | null
  price: number
  image_url: string | null
  is_available: boolean
  is_popular: boolean
  sort_order: number
  created_at: string
}

export type RestaurantTable = {
  id: string
  restaurant_id: string
  table_number: string
  qr_code_url: string | null
  created_at: string
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'completed'
  | 'cancelled'

export type PaymentStatus = 'unpaid' | 'paid' | 'refunded'

export type Order = {
  id: string
  restaurant_id: string
  table_id: string | null
  table_number: string | null
  status: OrderStatus
  payment_status: PaymentStatus
  subtotal: number
  tax: number
  total: number
  customer_name: string | null
  customer_email: string | null
  notes: string | null
  stripe_payment_intent_id: string | null
  created_at: string
  updated_at: string
  order_items?: OrderItem[]
}

export type OrderItem = {
  id: string
  order_id: string
  item_id: string | null
  name: string
  price: number
  quantity: number
  notes: string | null
  created_at: string
}

export type CartItem = {
  menuItem: MenuItem
  quantity: number
  notes?: string
}
