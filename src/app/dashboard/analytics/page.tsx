'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Order, OrderItem } from '@/lib/supabase'
import { formatPrice } from '@/lib/utils'

type TopItem = { name: string; count: number; revenue: number }

export default function AnalyticsPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState<'7d' | '30d' | 'all'>('30d')

  useEffect(() => { loadData() }, [period])

  async function loadData() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: rest } = await supabase.from('restaurants').select('id').eq('owner_id', user.id).single()
    if (!rest) return

    let query = supabase.from('orders').select('*, order_items(*)').eq('restaurant_id', rest.id).neq('status', 'cancelled')

    if (period !== 'all') {
      const days = period === '7d' ? 7 : 30
      const from = new Date(Date.now() - days * 86400000).toISOString()
      query = query.gte('created_at', from)
    }

    const { data } = await query.order('created_at', { ascending: false })
    setOrders(data || [])
    setLoading(false)
  }

  const revenue = orders.filter(o => o.payment_status === 'paid').reduce((s, o) => s + o.total, 0)
  const avgOrder = orders.length > 0 ? revenue / orders.filter(o => o.payment_status === 'paid').length : 0

  // Top items
  const itemMap: Record<string, TopItem> = {}
  orders.forEach(order => {
    ;(order.order_items as OrderItem[] || []).forEach(item => {
      if (!itemMap[item.name]) itemMap[item.name] = { name: item.name, count: 0, revenue: 0 }
      itemMap[item.name].count += item.quantity
      itemMap[item.name].revenue += item.price * item.quantity
    })
  })
  const topItems = Object.values(itemMap).sort((a, b) => b.count - a.count).slice(0, 10)

  // Orders by day (last 14 days)
  const dailyMap: Record<string, number> = {}
  const days14 = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(Date.now() - (13 - i) * 86400000)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  })
  days14.forEach(d => { dailyMap[d] = 0 })
  orders.forEach(o => {
    const d = new Date(o.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    if (dailyMap[d] !== undefined) dailyMap[d]++
  })
  const maxDaily = Math.max(...Object.values(dailyMap), 1)

  if (loading) return <div className="p-8"><div className="animate-pulse h-8 bg-stone-200 rounded w-48" /></div>

  return (
    <div className="p-8 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl text-stone-900">Analytics</h1>
          <p className="text-stone-500 text-sm mt-1">How your restaurant is performing</p>
        </div>
        <div className="flex gap-2">
          {(['7d', '30d', 'all'] as const).map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className={`px-4 py-1.5 rounded-full text-sm transition-colors ${period === p ? 'bg-stone-900 text-white' : 'bg-white border border-stone-200 text-stone-600 hover:border-stone-300'}`}>
              {p === '7d' ? '7 days' : p === '30d' ? '30 days' : 'All time'}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total revenue', value: formatPrice(revenue) },
          { label: 'Total orders', value: orders.length },
          { label: 'Avg order value', value: formatPrice(avgOrder) },
          { label: 'Items sold', value: orders.reduce((s, o) => s + (o.order_items?.length || 0), 0) },
        ].map(s => (
          <div key={s.label} className="bg-white border border-stone-200 rounded-xl p-5">
            <div className="text-2xl font-semibold text-stone-900">{s.value}</div>
            <div className="text-xs text-stone-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Orders chart */}
        <div className="bg-white border border-stone-200 rounded-xl p-6">
          <h2 className="font-semibold text-stone-900 mb-6">Orders — last 14 days</h2>
          <div className="flex items-end gap-1.5 h-32">
            {days14.map(day => (
              <div key={day} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-full bg-orange-200 rounded-t-sm transition-all"
                  style={{ height: `${(dailyMap[day] / maxDaily) * 100}%`, minHeight: dailyMap[day] > 0 ? 4 : 0, background: dailyMap[day] > 0 ? '#fb923c' : '#e7e5e4' }}
                />
              </div>
            ))}
          </div>
          <div className="flex justify-between text-xs text-stone-400 mt-2">
            <span>{days14[0]}</span>
            <span>{days14[days14.length - 1]}</span>
          </div>
        </div>

        {/* Top items */}
        <div className="bg-white border border-stone-200 rounded-xl p-6">
          <h2 className="font-semibold text-stone-900 mb-4">Top menu items</h2>
          {topItems.length === 0 ? (
            <p className="text-stone-400 text-sm">No data yet</p>
          ) : (
            <div className="space-y-3">
              {topItems.map(item => (
                <div key={item.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-stone-700 truncate">{item.name}</span>
                    <span className="text-stone-500 flex-shrink-0 ml-2">{item.count} sold</span>
                  </div>
                  <div className="h-1.5 bg-stone-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-orange-400 rounded-full"
                      style={{ width: `${(item.count / topItems[0].count) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
