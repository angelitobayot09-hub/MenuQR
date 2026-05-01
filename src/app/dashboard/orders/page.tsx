'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { formatPrice, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '@/lib/utils'
import type { Order, OrderStatus } from '@/lib/supabase'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

const STATUS_FLOW: OrderStatus[] = ['pending', 'confirmed', 'preparing', 'ready', 'completed']

const STATUS_ACTIONS: Record<string, string> = {
  pending: 'Confirm order',
  confirmed: 'Start preparing',
  preparing: 'Mark ready',
  ready: 'Complete',
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all')
  const [restaurantId, setRestaurantId] = useState<string | null>(null)

  useEffect(() => {
    loadOrders()
    const channel = supabase
      .channel('orders-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => loadOrders())
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [])

  async function loadOrders() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: rest } = await supabase
      .from('restaurants')
      .select('id')
      .eq('owner_id', user.id)
      .single()

    if (!rest) return
    setRestaurantId(rest.id)

    const { data } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .eq('restaurant_id', rest.id)
      .order('created_at', { ascending: false })
      .limit(100)

    setOrders(data || [])
    setLoading(false)
  }

  async function advanceStatus(order: Order) {
    const currentIndex = STATUS_FLOW.indexOf(order.status)
    if (currentIndex === -1 || currentIndex >= STATUS_FLOW.length - 1) return
    const nextStatus = STATUS_FLOW[currentIndex + 1]

    const { error } = await supabase
      .from('orders')
      .update({ status: nextStatus, updated_at: new Date().toISOString() })
      .eq('id', order.id)

    if (error) {
      toast.error('Failed to update order')
    } else {
      toast.success(`Order ${order.table_number ? `(Table ${order.table_number})` : ''} → ${ORDER_STATUS_LABELS[nextStatus]}`)
      loadOrders()
    }
  }

  async function cancelOrder(orderId: string) {
    const { error } = await supabase
      .from('orders')
      .update({ status: 'cancelled' })
      .eq('id', orderId)
    if (!error) { toast.success('Order cancelled'); loadOrders() }
  }

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter)

  const counts: Record<string, number> = {}
  orders.forEach(o => { counts[o.status] = (counts[o.status] || 0) + 1 })

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="font-display text-3xl text-stone-900">Orders</h1>
        <p className="text-stone-500 text-sm mt-1">Updates in real-time as customers order</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {(['all', 'pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'] as const).map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={cn(
              'px-4 py-1.5 rounded-full text-sm transition-colors',
              filter === s
                ? 'bg-stone-900 text-white'
                : 'bg-white border border-stone-200 text-stone-600 hover:border-stone-300'
            )}
          >
            {s === 'all' ? 'All' : ORDER_STATUS_LABELS[s]}
            {s !== 'all' && counts[s] ? (
              <span className="ml-1.5 text-xs opacity-60">{counts[s]}</span>
            ) : null}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-stone-200 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-xl p-16 text-center">
          <p className="text-stone-400">No orders found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(order => (
            <div key={order.id} className="bg-white border border-stone-200 rounded-xl p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-stone-100 rounded-xl flex items-center justify-center font-display text-lg font-bold text-stone-700">
                      {order.table_number || '?'}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-stone-900 text-sm">
                        Table {order.table_number}
                      </span>
                      <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', ORDER_STATUS_COLORS[order.status])}>
                        {ORDER_STATUS_LABELS[order.status]}
                      </span>
                      {order.payment_status === 'paid' && (
                        <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-green-100 text-green-700">Paid</span>
                      )}
                    </div>
                    <div className="text-xs text-stone-400 mb-2">
                      {new Date(order.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      {' · '}
                      #{order.id.slice(0, 8).toUpperCase()}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {order.order_items?.map(item => (
                        <span key={item.id} className="text-xs bg-stone-100 text-stone-600 px-2 py-0.5 rounded-full">
                          {item.quantity}× {item.name}
                        </span>
                      ))}
                    </div>
                    {order.notes && (
                      <p className="text-xs text-stone-500 mt-2 italic">"{order.notes}"</p>
                    )}
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="font-semibold text-stone-900 mb-2">{formatPrice(order.total)}</div>
                  <div className="flex gap-2">
                    {STATUS_ACTIONS[order.status] && (
                      <button
                        onClick={() => advanceStatus(order)}
                        className="text-xs bg-orange-500 text-white px-3 py-1.5 rounded-lg hover:bg-orange-600 transition-colors font-medium"
                      >
                        {STATUS_ACTIONS[order.status]}
                      </button>
                    )}
                    {['pending', 'confirmed'].includes(order.status) && (
                      <button
                        onClick={() => cancelOrder(order.id)}
                        className="text-xs border border-stone-200 text-stone-500 px-3 py-1.5 rounded-lg hover:bg-stone-50 transition-colors"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
