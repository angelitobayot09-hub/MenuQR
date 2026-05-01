'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Restaurant } from '@/lib/supabase'
import { slugify } from '@/lib/utils'
import toast from 'react-hot-toast'
import { ExternalLink } from 'lucide-react'

export default function SettingsPage() {
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null)
  const [form, setForm] = useState({ name: '', slug: '', description: '', accent_color: '#f97316', logo_url: '' })
  const [saving, setSaving] = useState(false)
  const [creating, setCreating] = useState(false)

  useEffect(() => { loadData() }, [])

  async function loadData() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data: rest } = await supabase.from('restaurants').select('*').eq('owner_id', user.id).single()
    if (rest) {
      setRestaurant(rest)
      setForm({ name: rest.name, slug: rest.slug, description: rest.description || '', accent_color: rest.accent_color, logo_url: rest.logo_url || '' })
    }
  }

  async function createRestaurant(e: React.FormEvent) {
    e.preventDefault()
    setCreating(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data, error } = await supabase.from('restaurants').insert({
      owner_id: user.id,
      name: form.name,
      slug: slugify(form.name),
      description: form.description || null,
      accent_color: form.accent_color,
      logo_url: form.logo_url || null,
    }).select().single()

    if (error) { toast.error(error.message) }
    else { toast.success('Restaurant created!'); setRestaurant(data); loadData() }
    setCreating(false)
  }

  async function updateRestaurant(e: React.FormEvent) {
    e.preventDefault()
    if (!restaurant) return
    setSaving(true)
    const { error } = await supabase.from('restaurants').update({
      name: form.name,
      slug: form.slug,
      description: form.description || null,
      accent_color: form.accent_color,
      logo_url: form.logo_url || null,
    }).eq('id', restaurant.id)

    if (error) { toast.error(error.message) }
    else { toast.success('Settings saved'); loadData() }
    setSaving(false)
  }

  const isNew = !restaurant

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="font-display text-3xl text-stone-900">Settings</h1>
        <p className="text-stone-500 text-sm mt-1">
          {isNew ? 'Set up your restaurant to get started' : 'Manage your restaurant profile'}
        </p>
      </div>

      <form onSubmit={isNew ? createRestaurant : updateRestaurant} className="space-y-6">
        <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-5">
          <h2 className="font-semibold text-stone-900">Restaurant details</h2>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Restaurant name *</label>
            <input
              required
              value={form.name}
              onChange={e => {
                const name = e.target.value
                setForm(f => ({ ...f, name, ...(isNew ? { slug: slugify(name) } : {}) }))
              }}
              placeholder="Bella's Kitchen"
              className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>

          {!isNew && (
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">URL slug</label>
              <div className="flex items-center gap-2">
                <span className="text-sm text-stone-400">/menu/</span>
                <input
                  value={form.slug}
                  onChange={e => setForm(f => ({ ...f, slug: slugify(e.target.value) }))}
                  className="flex-1 border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
              </div>
              <a
                href={`/menu/${form.slug}/preview`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-orange-600 hover:underline mt-1.5"
              >
                Preview your menu <ExternalLink size={11} />
              </a>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Description</label>
            <textarea
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              rows={3}
              placeholder="A short description shown on your menu page"
              className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Logo URL</label>
            <input
              value={form.logo_url}
              onChange={e => setForm(f => ({ ...f, logo_url: e.target.value }))}
              placeholder="https://your-site.com/logo.png"
              className="w-full border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Brand color</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={form.accent_color}
                onChange={e => setForm(f => ({ ...f, accent_color: e.target.value }))}
                className="w-12 h-10 rounded-lg border border-stone-200 cursor-pointer p-0.5"
              />
              <input
                value={form.accent_color}
                onChange={e => setForm(f => ({ ...f, accent_color: e.target.value }))}
                placeholder="#f97316"
                className="flex-1 border border-stone-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 font-mono"
              />
            </div>
            <p className="text-xs text-stone-400 mt-1">Used as the primary color on your customer-facing menu page</p>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving || creating}
          className="w-full bg-orange-500 text-white py-3 rounded-xl text-sm font-medium hover:bg-orange-600 transition-colors disabled:opacity-60"
        >
          {saving || creating ? 'Saving…' : isNew ? 'Create restaurant' : 'Save changes'}
        </button>
      </form>
    </div>
  )
}
