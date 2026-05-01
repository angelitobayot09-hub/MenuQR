'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { formatPrice, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '@/lib/utils'
import type { Order, Restaurant } from '@/lib/supabase'
import { TrendingUp, ShoppingBag, Clock, DollarSign } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

export default function DashboardPage() {
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null)
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()

    // Subscribe to realtime order updates
    const channel = supabase
      .channel('dashboard-orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        loadData()
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  async function loadData() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: rest } = await supabase
      .from('restaurants')
      .select('*')
      .eq('owner_id', user.id)
      .single()

    if (rest) {
      setRestaurant(rest)

      const today = new Date()
      today.setHours(0, 0, 0, 0)

      const { data: orderData } = await supabase
        .from('orders')
        .select('*, order_items(*)')
        .eq('restaurant_id', rest.id)
        .gte('created_at', today.toISOString())
        .order('created_at', { ascending: false })

      setOrders(orderData || [])
    }
    setLoading(false)
  }

  const todayRevenue = orders
    .filter(o => o.payment_status === 'paid')
    .reduce((sum, o) => sum + o.total, 0)

  const activeOrders = orders.filter(o =>
    ['pending', 'confirmed', 'preparing'].includes(o.status)
  )

  const avgOrder = orders.length > 0
    ? orders.reduce((sum, o) => sum + o.total, 0) / orders.length
    : 0

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-stone-200 rounded w-48" />
          <div className="grid grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-28 bg-stone-200 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-6xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-3xl text-stone-900">
          {restaurant ? `${restaurant.name}` : 'Dashboard'}
        </h1>
        <p className="text-stone-500 text-sm mt-1">Today&apos;s overview · {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Today's revenue", value: formatPrice(todayRevenue), icon: DollarSign, color: 'text-green-600 bg-green-50' },
          { label: 'Active orders', value: activeOrders.length, icon: Clock, color: 'text-orange-600 bg-orange-50' },
          { label: 'Total orders today', value: orders.length, icon: ShoppingBag, color: 'text-blue-600 bg-blue-50' },
          { label: 'Avg order value', value: formatPrice(avgOrder), icon: TrendingUp, color: 'text-purple-600 bg-purple-50' },
        ].map(stat => (
          <div key={stat.label} className="bg-white border border-stone-200 rounded-xl p-5">
            <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center mb-3', stat.color)}>
              <stat.icon size={16} />
            </div>
            <div className="text-2xl font-semibold text-stone-900">{stat.value}</div>
            <div className="text-xs text-stone-500 mt-0.5">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Setup prompt if no restaurant */}
      {!restaurant && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-6 mb-8">
          <h2 className="font-semibold text-stone-900 mb-2">Finish setting up your restaurant</h2>
          <p className="text-sm text-stone-600 mb-4">Add your restaurant details, build your menu, and generate QR codes to start taking orders.</p>
          <Link href="/dashboard/settings" className="inline-flex items-center gap-2 bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-orange-600 transition-colors">
            Set up my restaurant
          </Link>
        </div>
      )}

      {/* Live orders */}
      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-stone-100 flex items-center justify-between">
          <h2 className="font-semibold text-stone-900">Live orders</h2>
          <Link href="/dashboard/orders" className="text-sm text-orange-600 hover:underline">View all</Link>
        </div>
        {activeOrders.length === 0 ? (
          <div className="p-12 text-center">
            <ShoppingBag size={32} className="text-stone-200 mx-auto mb-3" />
            <p className="text-stone-400 text-sm">No active orders right now</p>
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {activeOrders.map(order => (
              <div key={order.id} className="p-4 flex items-center gap-4">
                <div className="text-center min-w-[48px]">
                  <div className="text-lg font-display font-bold text-stone-900">{order.table_number}</div>
                  <div className="text-xs text-stone-400">table</div>
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-stone-900">
                    {order.order_items?.length || 0} item{(order.order_items?.length || 0) !== 1 ? 's' : ''}
                  </div>
                  <div className="text-xs text-stone-400">
                    {new Date(order.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                <div className="text-sm font-semibold text-stone-900">{formatPrice(order.total)}</div>
                <span className={cn('text-xs px-2.5 py-1 rounded-full font-medium', ORDER_STATUS_COLORS[order.status])}>
                  {ORDER_STATUS_LABELS[order.status]}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
