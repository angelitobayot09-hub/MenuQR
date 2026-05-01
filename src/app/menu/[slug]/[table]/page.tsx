'use client'

import { useEffect, useState } from 'react'
import { notFound, useParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import type { Restaurant, MenuCategory, MenuItem } from '@/lib/supabase'
import MenuClient from './menu-client'

export default function MenuPage() {
  const params = useParams<{ slug: string; table: string }>()
  const slug = params?.slug as string
  const table = params?.table as string

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null)
  const [categories, setCategories] = useState<MenuCategory[]>([])
  const [items, setItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function load() {
      const { data: rest } = await supabase
        .from('restaurants')
        .select('*')
        .eq('slug', slug)
        .eq('is_active', true)
        .single()

      if (cancelled) return
      if (!rest) {
        setMissing(true)
        setLoading(false)
        return
      }

      const [{ data: cats }, { data: itemData }] = await Promise.all([
        supabase
          .from('menu_categories')
          .select('*')
          .eq('restaurant_id', rest.id)
          .order('sort_order'),
        supabase
          .from('menu_items')
          .select('*')
          .eq('restaurant_id', rest.id)
          .eq('is_available', true)
          .order('sort_order'),
      ])

      if (cancelled) return

      // Verify table exists (skip if "preview")
      if (table !== 'preview') {
        const { data: tableData } = await supabase
          .from('restaurant_tables')
          .select('id')
          .eq('restaurant_id', rest.id)
          .eq('table_number', table)
          .single()

        if (!tableData) {
          setMissing(true)
          setLoading(false)
          return
        }
      }

      setRestaurant(rest as Restaurant)
      setCategories((cats as MenuCategory[]) || [])
      setItems((itemData as MenuItem[]) || [])
      setLoading(false)
    }
    load()
    return () => { cancelled = true }
  }, [slug, table])

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="animate-pulse text-stone-400 text-sm">Loading menu…</div>
      </div>
    )
  }

  if (missing || !restaurant) {
    notFound()
  }

  return (
    <MenuClient
      restaurant={restaurant}
      categories={categories}
      items={items}
      tableNumber={table}
    />
  )
}
