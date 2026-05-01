import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartItem, MenuItem } from './supabase-types'

type CartStore = {
  items: CartItem[]
  restaurantId: string | null
  tableNumber: string | null
  setTable: (restaurantId: string, tableNumber: string) => void
  addItem: (item: MenuItem) => void
  removeItem: (itemId: string) => void
  updateQuantity: (itemId: string, quantity: number) => void
  updateNotes: (itemId: string, notes: string) => void
  clearCart: () => void
  total: () => number
  itemCount: () => number
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      restaurantId: null,
      tableNumber: null,

      setTable: (restaurantId, tableNumber) =>
        set({ restaurantId, tableNumber }),

      addItem: (menuItem) => {
        const items = get().items
        const existing = items.find(i => i.menuItem.id === menuItem.id)
        if (existing) {
          set({
            items: items.map(i =>
              i.menuItem.id === menuItem.id
                ? { ...i, quantity: i.quantity + 1 }
                : i
            ),
          })
        } else {
          set({ items: [...items, { menuItem, quantity: 1 }] })
        }
      },

      removeItem: (itemId) =>
        set({ items: get().items.filter(i => i.menuItem.id !== itemId) }),

      updateQuantity: (itemId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(itemId)
          return
        }
        set({
          items: get().items.map(i =>
            i.menuItem.id === itemId ? { ...i, quantity } : i
          ),
        })
      },

      updateNotes: (itemId, notes) =>
        set({
          items: get().items.map(i =>
            i.menuItem.id === itemId ? { ...i, notes } : i
          ),
        }),

      clearCart: () => set({ items: [] }),

      total: () =>
        get().items.reduce((sum, i) => sum + i.menuItem.price * i.quantity, 0),

      itemCount: () =>
        get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    { name: 'menuqr-cart' }
  )
)
