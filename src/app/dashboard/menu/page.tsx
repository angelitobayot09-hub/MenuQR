'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { MenuItem, MenuCategory, Restaurant } from '@/lib/supabase'
import { formatPrice } from '@/lib/utils'
import { Plus, Pencil, Trash2, Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'

type ItemForm = {
  name: string; description: string; price: string; category_id: string
  image_url: string; is_available: boolean; is_popular: boolean
}

const EMPTY_FORM: ItemForm = {
  name: '', description: '', price: '', category_id: '',
  image_url: '', is_available: true, is_popular: false,
}

export default function MenuPage() {
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null)
  const [categories, setCategories] = useState<MenuCategory[]>([])
  const [items, setItems] = useState<MenuItem[]>([])
  const [showItemModal, setShowItemModal] = useState(false)
  const [editItem, setEditItem] = useState<MenuItem | null>(null)
  const [form, setForm] = useState<ItemForm>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [newCatName, setNewCatName] = useState('')

  useEffect(() => { loadData() }, [])

  async function loadData() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data: rest } = await supabase.from('restaurants').select('*').eq('owner_id', user.id).single()
    if (!rest) return
    setRestaurant(rest)
    const { data: cats } = await supabase.from('menu_categories').select('*').eq('restaurant_id', rest.id).order('sort_order')
    const { data: itemData } = await supabase.from('menu_items').select('*').eq('restaurant_id', rest.id).order('sort_order')
    setCategories(cats || [])
    setItems(itemData || [])
  }

  function openNew() { setEditItem(null); setForm(EMPTY_FORM); setShowItemModal(true) }
  function openEdit(item: MenuItem) {
    setEditItem(item)
    setForm({ name: item.name, description: item.description || '', price: String(item.price), category_id: item.category_id || '', image_url: item.image_url || '', is_available: item.is_available, is_popular: item.is_popular })
    setShowItemModal(true)
  }

  async function saveItem(e: React.FormEvent) {
    e.preventDefault()
    if (!restaurant) return
    setSaving(true)
    const payload = {
      restaurant_id: restaurant.id,
      name: form.name,
      description: form.description || null,
      price: parseFloat(form.price),
      category_id: form.category_id || null,
      image_url: form.image_url || null,
      is_available: form.is_available,
      is_popular: form.is_popular,
    }
    const { error } = editItem
      ? await supabase.from('menu_items').update(payload).eq('id', editItem.id)
      : await supabase.from('menu_items').insert(payload)
    if (error) { toast.error('Save failed'); } else {
      toast.success(editItem ? 'Item updated' : 'Item added')
      setShowItemModal(false)
      loadData()
    }
    setSaving(false)
  }

  async function deleteItem(id: string) {
    if (!confirm('Delete this item?')) return
    await supabase.from('menu_items').delete().eq('id', id)
    toast.success('Item deleted')
    loadData()
  }

  async function toggleAvailability(item: MenuItem) {
    await supabase.from('menu_items').update({ is_available: !item.is_available }).eq('id', item.id)
    loadData()
  }

  async function addCategory() {
    if (!newCatName.trim() || !restaurant) return
    await supabase.from('menu_categories').insert({ restaurant_id: restaurant.id, name: newCatName.trim(), sort_order: categories.length })
    setNewCatName('')
    loadData()
  }

  const itemsByCategory = categories.map(cat => ({
    cat,
    items: items.filter(i => i.category_id === cat.id),
  }))
  const uncategorized = items.filter(i => !i.category_id)

  return (
    <div className="p-8 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl text-stone-900">Menu</h1>
          <p className="text-stone-500 text-sm mt-1">{items.length} items across {categories.length} categories</p>
        </div>
        <button onClick={openNew} className="flex items-center gap-2 bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-orange-600 transition-colors">
          <Plus size={16} /> Add item
        </button>
      </div>

      {/* Add category */}
      <div className="bg-white border border-stone-200 rounded-xl p-4 mb-6 flex gap-3">
        <input
          value={newCatName}
          onChange={e => setNewCatName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addCategory()}
          placeholder="New category name (e.g. Starters, Mains, Drinks)"
          className="flex-1 border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
        />
        <button onClick={addCategory} className="px-4 py-2 border border-stone-200 rounded-lg text-sm hover:bg-stone-50 transition-colors">
          Add category
        </button>
      </div>

      {/* Menu sections */}
      <div className="space-y-6">
        {itemsByCategory.map(({ cat, items: catItems }) => (
          <section key={cat.id} className="bg-white border border-stone-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3 bg-stone-50 border-b border-stone-200">
              <h2 className="font-semibold text-stone-900">{cat.name}</h2>
            </div>
            {catItems.length === 0 ? (
              <div className="p-8 text-center text-stone-400 text-sm">No items in this category yet</div>
            ) : (
              <div className="divide-y divide-stone-100">
                {catItems.map(item => <ItemRow key={item.id} item={item} onEdit={openEdit} onDelete={deleteItem} onToggle={toggleAvailability} />)}
              </div>
            )}
          </section>
        ))}

        {uncategorized.length > 0 && (
          <section className="bg-white border border-stone-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3 bg-stone-50 border-b border-stone-200">
              <h2 className="font-semibold text-stone-500 text-sm">Uncategorized</h2>
            </div>
            <div className="divide-y divide-stone-100">
              {uncategorized.map(item => <ItemRow key={item.id} item={item} onEdit={openEdit} onDelete={deleteItem} onToggle={toggleAvailability} />)}
            </div>
          </section>
        )}

        {items.length === 0 && (
          <div className="bg-white border border-dashed border-stone-300 rounded-xl p-16 text-center">
            <p className="text-stone-400 mb-4">Your menu is empty</p>
            <button onClick={openNew} className="text-sm text-orange-600 hover:underline">Add your first item →</button>
          </div>
        )}
      </div>

      {/* Item modal */}
      {showItemModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl">
            <h2 className="font-display text-2xl text-stone-900 mb-6">{editItem ? 'Edit item' : 'New item'}</h2>
            <form onSubmit={saveItem} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Name *</label>
                <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Description</label>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                  rows={2} className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">Price *</label>
                  <input required type="number" step="0.01" min="0" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })}
                    className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1">Category</label>
                  <select value={form.category_id} onChange={e => setForm({ ...form, category_id: e.target.value })}
                    className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white">
                    <option value="">None</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1">Image URL</label>
                <input value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} placeholder="https://..."
                  className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
              </div>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={form.is_available} onChange={e => setForm({ ...form, is_available: e.target.checked })} className="rounded" />
                  Available
                </label>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={form.is_popular} onChange={e => setForm({ ...form, is_popular: e.target.checked })} className="rounded" />
                  Mark as popular
                </label>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowItemModal(false)}
                  className="flex-1 border border-stone-200 rounded-xl py-2.5 text-sm hover:bg-stone-50 transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  className="flex-1 bg-orange-500 text-white rounded-xl py-2.5 text-sm font-medium hover:bg-orange-600 transition-colors disabled:opacity-60">
                  {saving ? 'Saving…' : (editItem ? 'Save changes' : 'Add item')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function ItemRow({ item, onEdit, onDelete, onToggle }: {
  item: MenuItem
  onEdit: (item: MenuItem) => void
  onDelete: (id: string) => void
  onToggle: (item: MenuItem) => void
}) {
  return (
    <div className="flex items-center gap-4 px-5 py-3.5">
      {item.image_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.image_url} alt={item.name} className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
      ) : (
        <div className="w-12 h-12 rounded-lg bg-stone-100 flex-shrink-0" />
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium text-stone-900 text-sm">{item.name}</span>
          {item.is_popular && <span className="text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full">Popular</span>}
          {!item.is_available && <span className="text-xs bg-stone-100 text-stone-500 px-1.5 py-0.5 rounded-full">Hidden</span>}
        </div>
        {item.description && <p className="text-xs text-stone-400 truncate">{item.description}</p>}
      </div>
      <span className="font-semibold text-stone-900 text-sm">{formatPrice(item.price)}</span>
      <div className="flex items-center gap-1">
        <button onClick={() => onToggle(item)} className="p-1.5 rounded-lg hover:bg-stone-100 transition-colors text-stone-400">
          {item.is_available ? <Eye size={15} /> : <EyeOff size={15} />}
        </button>
        <button onClick={() => onEdit(item)} className="p-1.5 rounded-lg hover:bg-stone-100 transition-colors text-stone-400">
          <Pencil size={15} />
        </button>
        <button onClick={() => onDelete(item.id)} className="p-1.5 rounded-lg hover:bg-red-50 hover:text-red-500 transition-colors text-stone-400">
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  )
}
