'use client'

import { useState, useEffect, useRef } from 'react'
import type { Restaurant, MenuCategory, MenuItem } from '@/lib/supabase'
import { useCartStore } from '@/lib/cart-store'
import { formatPrice } from '@/lib/utils'
import { ShoppingCart, Plus, Minus, X, Star, ChevronRight, Check } from 'lucide-react'
import toast from 'react-hot-toast'
import { supabase } from '@/lib/supabase'
import { cn } from '@/lib/utils'

type Props = {
  restaurant: Restaurant
  categories: MenuCategory[]
  items: MenuItem[]
  tableNumber: string
}

type Step = 'menu' | 'cart' | 'details' | 'success'

export default function MenuClient({ restaurant, categories, items, tableNumber }: Props) {
  const [activeCategory, setActiveCategory] = useState(categories[0]?.id || 'all')
  const [step, setStep] = useState<Step>('menu')
  const [placingOrder, setPlacingOrder] = useState(false)
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null)
  const [customerName, setCustomerName] = useState('')
  const [orderNotes, setOrderNotes] = useState('')
  const [orderId, setOrderId] = useState('')

  const { items: cartItems, addItem, removeItem, updateQuantity, clearCart, total, itemCount, setTable } = useCartStore()

  const accent = restaurant.accent_color || '#f97316'

  useEffect(() => {
    setTable(restaurant.id, tableNumber)
  }, [restaurant.id, tableNumber, setTable])

  const itemsByCategory: Array<{ cat: MenuCategory | null; catItems: MenuItem[] }> = []

  if (activeCategory === 'all') {
    categories.forEach(cat => {
      const catItems = items.filter(i => i.category_id === cat.id)
      if (catItems.length) itemsByCategory.push({ cat, catItems })
    })
    const uncategorized = items.filter(i => !i.category_id)
    if (uncategorized.length) itemsByCategory.push({ cat: null, catItems: uncategorized })
  } else {
    const cat = categories.find(c => c.id === activeCategory)!
    const catItems = items.filter(i => i.category_id === activeCategory)
    itemsByCategory.push({ cat, catItems })
  }

  const cartCount = (itemId: string) => cartItems.find(i => i.menuItem.id === itemId)?.quantity || 0

  async function placeOrder() {
    if (cartItems.length === 0) return
    setPlacingOrder(true)
    try {
      const subtotal = total()
      const tax = subtotal * 0.08
      const totalAmount = subtotal + tax

      const { data: order, error } = await supabase.from('orders').insert({
        restaurant_id: restaurant.id,
        table_number: tableNumber === 'preview' ? 'Preview' : tableNumber,
        subtotal,
        tax,
        total: totalAmount,
        customer_name: customerName || null,
        notes: orderNotes || null,
        status: 'pending',
        payment_status: 'unpaid',
      }).select().single()

      if (error || !order) throw error || new Error('Order failed')

      await supabase.from('order_items').insert(
        cartItems.map(ci => ({
          order_id: order.id,
          item_id: ci.menuItem.id,
          name: ci.menuItem.name,
          price: ci.menuItem.price,
          quantity: ci.quantity,
          notes: ci.notes || null,
        }))
      )

      setOrderId(order.id.slice(0, 8).toUpperCase())
      clearCart()
      setStep('success')
    } catch {
      toast.error('Failed to place order. Please try again.')
    } finally {
      setPlacingOrder(false)
    }
  }

  // ── Success screen ──
  if (step === 'success') {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center p-6">
        <div className="text-center max-w-sm">
          <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6"
            style={{ backgroundColor: accent + '20' }}>
            <Check size={36} style={{ color: accent }} />
          </div>
          <h1 className="font-display text-4xl text-stone-900 mb-3">Order placed!</h1>
          <p className="text-stone-500 mb-2">Order #{orderId}</p>
          <p className="text-stone-500 text-sm mb-8">
            Your order has been sent to the kitchen. We&apos;ll have it ready shortly.
          </p>
          <button
            onClick={() => setStep('menu')}
            className="w-full py-3 rounded-xl text-white font-medium transition-opacity hover:opacity-90"
            style={{ backgroundColor: accent }}
          >
            Back to menu
          </button>
        </div>
      </div>
    )
  }

  // ── Details / confirm screen ──
  if (step === 'details') {
    return (
      <div className="min-h-screen bg-stone-50">
        <div className="sticky top-0 bg-white border-b border-stone-200 px-4 py-3 flex items-center gap-3 z-10">
          <button onClick={() => setStep('cart')} className="text-stone-500 hover:text-stone-800">
            <ChevronRight size={20} className="rotate-180" />
          </button>
          <h1 className="font-semibold text-stone-900">Confirm order</h1>
        </div>

        <div className="max-w-lg mx-auto p-4 space-y-4">
          {/* Order summary */}
          <div className="bg-white border border-stone-200 rounded-xl p-4">
            <h2 className="font-semibold text-stone-900 mb-3">Your order</h2>
            <div className="space-y-2">
              {cartItems.map(ci => (
                <div key={ci.menuItem.id} className="flex justify-between text-sm">
                  <span className="text-stone-700">{ci.quantity}× {ci.menuItem.name}</span>
                  <span className="text-stone-900 font-medium">{formatPrice(ci.menuItem.price * ci.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-stone-100 mt-3 pt-3 space-y-1">
              <div className="flex justify-between text-sm text-stone-500">
                <span>Subtotal</span><span>{formatPrice(total())}</span>
              </div>
              <div className="flex justify-between text-sm text-stone-500">
                <span>Tax (8%)</span><span>{formatPrice(total() * 0.08)}</span>
              </div>
              <div className="flex justify-between font-semibold text-stone-900 text-base pt-1">
                <span>Total</span><span>{formatPrice(total() * 1.08)}</span>
              </div>
            </div>
          </div>

          {/* Optional details */}
          <div className="bg-white border border-stone-200 rounded-xl p-4 space-y-4">
            <h2 className="font-semibold text-stone-900">Details (optional)</h2>
            <div>
              <label className="block text-sm text-stone-600 mb-1">Your name</label>
              <input value={customerName} onChange={e => setCustomerName(e.target.value)}
                placeholder="So we can call your name"
                className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 transition"
                style={{ '--tw-ring-color': accent } as React.CSSProperties} />
            </div>
            <div>
              <label className="block text-sm text-stone-600 mb-1">Special requests</label>
              <textarea value={orderNotes} onChange={e => setOrderNotes(e.target.value)}
                placeholder="Allergies, dietary requirements..."
                rows={2} className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 resize-none transition"
                style={{ '--tw-ring-color': accent } as React.CSSProperties} />
            </div>
          </div>

          <button onClick={placeOrder} disabled={placingOrder}
            className="w-full py-4 rounded-xl text-white font-medium text-base disabled:opacity-60 transition-opacity hover:opacity-90"
            style={{ backgroundColor: accent }}>
            {placingOrder ? 'Placing order…' : `Place order · ${formatPrice(total() * 1.08)}`}
          </button>
          <p className="text-center text-xs text-stone-400">Payment at the table or on pickup</p>
        </div>
      </div>
    )
  }

  // ── Cart screen ──
  if (step === 'cart') {
    return (
      <div className="min-h-screen bg-stone-50">
        <div className="sticky top-0 bg-white border-b border-stone-200 px-4 py-3 flex items-center gap-3 z-10">
          <button onClick={() => setStep('menu')} className="text-stone-500 hover:text-stone-800">
            <ChevronRight size={20} className="rotate-180" />
          </button>
          <h1 className="font-semibold text-stone-900">Your cart</h1>
        </div>

        <div className="max-w-lg mx-auto p-4">
          {cartItems.length === 0 ? (
            <div className="text-center py-20">
              <ShoppingCart size={40} className="text-stone-200 mx-auto mb-4" />
              <p className="text-stone-400">Your cart is empty</p>
              <button onClick={() => setStep('menu')} className="mt-4 text-sm underline" style={{ color: accent }}>
                Browse menu
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-3 mb-6">
                {cartItems.map(ci => (
                  <div key={ci.menuItem.id} className="bg-white border border-stone-200 rounded-xl p-4">
                    <div className="flex justify-between items-start gap-3">
                      <div className="flex-1">
                        <p className="font-medium text-stone-900 text-sm">{ci.menuItem.name}</p>
                        <p className="text-sm text-stone-500">{formatPrice(ci.menuItem.price)} each</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button onClick={() => updateQuantity(ci.menuItem.id, ci.quantity - 1)}
                          className="w-7 h-7 rounded-full border border-stone-200 flex items-center justify-center hover:bg-stone-50 transition-colors">
                          <Minus size={12} />
                        </button>
                        <span className="text-sm font-semibold w-4 text-center">{ci.quantity}</span>
                        <button onClick={() => addItem(ci.menuItem)}
                          className="w-7 h-7 rounded-full flex items-center justify-center text-white transition-opacity hover:opacity-80"
                          style={{ backgroundColor: accent }}>
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button onClick={() => setStep('details')}
                className="w-full py-4 rounded-xl text-white font-medium text-base transition-opacity hover:opacity-90"
                style={{ backgroundColor: accent }}>
                Continue · {formatPrice(total())}
              </button>
            </>
          )}
        </div>
      </div>
    )
  }

  // ── Main menu screen ──
  return (
    <div className="min-h-screen bg-stone-50 pb-32">
      {/* Header */}
      <div className="text-white px-4 pt-10 pb-6" style={{ backgroundColor: accent }}>
        {restaurant.logo_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={restaurant.logo_url} alt={restaurant.name} className="w-14 h-14 rounded-2xl mb-3 object-cover border-2 border-white/20" />
        )}
        <h1 className="font-display text-3xl mb-1">{restaurant.name}</h1>
        {restaurant.description && <p className="text-white/80 text-sm">{restaurant.description}</p>}
        <p className="text-white/60 text-xs mt-2">Table {tableNumber}</p>
      </div>

      {/* Category nav */}
      <div className="sticky top-0 z-10 bg-white border-b border-stone-200 overflow-x-auto">
        <div className="flex gap-0 px-1">
          <button
            onClick={() => setActiveCategory('all')}
            className={cn('px-4 py-3.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors',
              activeCategory === 'all' ? 'border-current' : 'border-transparent text-stone-500 hover:text-stone-700')}
            style={activeCategory === 'all' ? { color: accent, borderColor: accent } : {}}
          >
            All
          </button>
          {categories.map(cat => (
            <button key={cat.id} onClick={() => setActiveCategory(cat.id)}
              className={cn('px-4 py-3.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors',
                activeCategory === cat.id ? 'border-current' : 'border-transparent text-stone-500 hover:text-stone-700')}
              style={activeCategory === cat.id ? { color: accent, borderColor: accent } : {}}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Items */}
      <div className="max-w-lg mx-auto px-4 py-4 space-y-6">
        {itemsByCategory.map(({ cat, catItems }) => (
          <section key={cat?.id || 'uncategorized'}>
            {cat && <h2 className="font-semibold text-stone-900 mb-3">{cat.name}</h2>}
            <div className="space-y-2">
              {catItems.map(item => {
                const qty = cartCount(item.id)
                return (
                  <div key={item.id}
                    className="bg-white border border-stone-200 rounded-xl overflow-hidden flex cursor-pointer hover:border-stone-300 transition-colors menu-item-enter"
                    onClick={() => setSelectedItem(item)}
                  >
                    {item.image_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.image_url} alt={item.name} className="w-24 h-24 object-cover flex-shrink-0" />
                    )}
                    <div className="flex-1 p-3 flex justify-between items-start">
                      <div className="flex-1 mr-2">
                        <div className="flex items-center gap-1.5">
                          <span className="font-medium text-stone-900 text-sm">{item.name}</span>
                          {item.is_popular && <Star size={11} className="text-amber-500 fill-amber-500" />}
                        </div>
                        {item.description && (
                          <p className="text-xs text-stone-400 mt-0.5 line-clamp-2">{item.description}</p>
                        )}
                        <p className="text-sm font-semibold text-stone-900 mt-1.5">{formatPrice(item.price)}</p>
                      </div>
                      <div onClick={e => { e.stopPropagation() }}>
                        {qty > 0 ? (
                          <div className="flex items-center gap-2">
                            <button onClick={() => updateQuantity(item.id, qty - 1)}
                              className="w-7 h-7 rounded-full border border-stone-200 flex items-center justify-center hover:bg-stone-50 transition-colors">
                              <Minus size={12} />
                            </button>
                            <span className="text-sm font-bold w-4 text-center">{qty}</span>
                            <button onClick={() => addItem(item)}
                              className="w-7 h-7 rounded-full flex items-center justify-center text-white"
                              style={{ backgroundColor: accent }}>
                              <Plus size={12} />
                            </button>
                          </div>
                        ) : (
                          <button onClick={() => addItem(item)}
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white transition-opacity hover:opacity-80"
                            style={{ backgroundColor: accent }}>
                            <Plus size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Item detail modal */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center">
          <div className="bg-white w-full max-w-lg rounded-t-3xl max-h-[80vh] overflow-y-auto cart-panel">
            <div className="p-4">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1 mr-4">
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-2xl text-stone-900">{selectedItem.name}</h2>
                    {selectedItem.is_popular && <Star size={14} className="text-amber-500 fill-amber-500" />}
                  </div>
                  {selectedItem.description && (
                    <p className="text-stone-500 text-sm mt-1">{selectedItem.description}</p>
                  )}
                  <p className="text-xl font-semibold text-stone-900 mt-2">{formatPrice(selectedItem.price)}</p>
                </div>
                <button onClick={() => setSelectedItem(null)}
                  className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center flex-shrink-0">
                  <X size={16} />
                </button>
              </div>
              {selectedItem.image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={selectedItem.image_url} alt={selectedItem.name}
                  className="w-full h-48 object-cover rounded-xl mb-4" />
              )}
              <button
                onClick={() => { addItem(selectedItem); setSelectedItem(null); toast.success(`${selectedItem.name} added`) }}
                className="w-full py-3.5 rounded-xl text-white font-medium transition-opacity hover:opacity-90"
                style={{ backgroundColor: accent }}>
                Add to order · {formatPrice(selectedItem.price)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating cart */}
      {itemCount() > 0 && step === 'menu' && (
        <div className="fixed bottom-6 left-0 right-0 flex justify-center px-4 z-40">
          <button
            onClick={() => setStep('cart')}
            className="flex items-center gap-4 text-white px-6 py-3.5 rounded-2xl shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.99]"
            style={{ backgroundColor: accent }}
          >
            <div className="w-6 h-6 bg-white/20 rounded-lg flex items-center justify-center text-sm font-bold">
              {itemCount()}
            </div>
            <span className="font-medium">View cart</span>
            <span className="font-semibold">{formatPrice(total())}</span>
          </button>
        </div>
      )}
    </div>
  )
}
