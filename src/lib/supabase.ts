/**
 * DEMO MODE
 *
 * The original implementation talked to a real Supabase instance. For the
 * presentation build we swap it for an in-memory mock that mimics the same
 * API surface so the rest of the codebase doesn't need to change.
 *
 * To restore the real client, replace `mockClient` with `createClient(...)`
 * and put your env vars back in `.env.local`.
 */

import { mockClient } from './mock-db'

export const supabase = mockClient

// Re-export types so existing `import type { Restaurant } from '@/lib/supabase'`
// keeps working.
export type {
  Restaurant,
  MenuCategory,
  MenuItem,
  RestaurantTable,
  Order,
  OrderItem,
  OrderStatus,
  PaymentStatus,
  CartItem,
} from './supabase-types'
