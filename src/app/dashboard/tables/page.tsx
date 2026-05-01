'use client'

import { useEffect, useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import type { RestaurantTable, Restaurant } from '@/lib/supabase'
import { generateTableUrl } from '@/lib/utils'
import { Plus, Download, QrCode, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import QRCode from 'qrcode'

export default function TablesPage() {
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null)
  const [tables, setTables] = useState<RestaurantTable[]>([])
  const [newTableNum, setNewTableNum] = useState('')
  const [qrUrls, setQrUrls] = useState<Record<string, string>>({})
  const canvasRefs = useRef<Record<string, HTMLCanvasElement | null>>({})

  useEffect(() => { loadData() }, [])

  async function loadData() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data: rest } = await supabase.from('restaurants').select('*').eq('owner_id', user.id).single()
    if (!rest) return
    setRestaurant(rest)
    const { data } = await supabase.from('restaurant_tables').select('*').eq('restaurant_id', rest.id).order('table_number')
    setTables(data || [])

    // Generate QR codes
    const urls: Record<string, string> = {}
    for (const table of (data || [])) {
      const url = generateTableUrl(rest.slug, table.table_number)
      try {
        urls[table.id] = await QRCode.toDataURL(url, { width: 300, margin: 2, color: { dark: '#1c1917', light: '#ffffff' } })
      } catch {}
    }
    setQrUrls(urls)
  }

  async function addTable() {
    if (!newTableNum.trim() || !restaurant) return
    const { error } = await supabase.from('restaurant_tables').insert({
      restaurant_id: restaurant.id,
      table_number: newTableNum.trim(),
    })
    if (error) {
      toast.error(error.message.includes('unique') ? 'Table number already exists' : 'Failed to add table')
    } else {
      toast.success(`Table ${newTableNum} added`)
      setNewTableNum('')
      loadData()
    }
  }

  async function deleteTable(id: string, num: string) {
    if (!confirm(`Delete table ${num}? Any associated QR links will stop working.`)) return
    await supabase.from('restaurant_tables').delete().eq('id', id)
    toast.success('Table deleted')
    loadData()
  }

  async function addBulkTables() {
    if (!restaurant) return
    const count = parseInt(prompt('How many tables to add? (will be numbered 1, 2, 3...)') || '0')
    if (!count || count < 1) return
    const inserts = Array.from({ length: count }, (_, i) => ({
      restaurant_id: restaurant.id,
      table_number: String(i + 1),
    }))
    await supabase.from('restaurant_tables').insert(inserts)
    toast.success(`${count} tables added`)
    loadData()
  }

  function downloadQr(tableId: string, tableNum: string) {
    const url = qrUrls[tableId]
    if (!url) return
    const a = document.createElement('a')
    a.href = url
    a.download = `table-${tableNum}-qr.png`
    a.click()
  }

  function downloadAll() {
    tables.forEach(t => downloadQr(t.id, t.table_number))
    toast.success('Downloading all QR codes')
  }

  return (
    <div className="p-8 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl text-stone-900">Tables & QR Codes</h1>
          <p className="text-stone-500 text-sm mt-1">{tables.length} tables configured</p>
        </div>
        <div className="flex gap-3">
          {tables.length > 0 && (
            <button onClick={downloadAll} className="flex items-center gap-2 border border-stone-200 text-stone-700 px-4 py-2 rounded-lg text-sm hover:bg-stone-50 transition-colors">
              <Download size={16} /> Download all
            </button>
          )}
          <button onClick={addBulkTables} className="flex items-center gap-2 border border-stone-200 text-stone-700 px-4 py-2 rounded-lg text-sm hover:bg-stone-50 transition-colors">
            <Plus size={16} /> Add multiple
          </button>
        </div>
      </div>

      {/* Add single table */}
      <div className="bg-white border border-stone-200 rounded-xl p-4 mb-6 flex gap-3">
        <input
          value={newTableNum}
          onChange={e => setNewTableNum(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addTable()}
          placeholder='Table number or name (e.g. 1, 12, Bar, Patio-A)'
          className="flex-1 border border-stone-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
        />
        <button onClick={addTable} className="flex items-center gap-2 bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-orange-600 transition-colors">
          <Plus size={16} /> Add table
        </button>
      </div>

      {/* QR url preview */}
      {restaurant && (
        <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 mb-6 text-sm text-stone-600">
          <span className="font-medium text-stone-900">Menu URL pattern: </span>
          <span className="font-mono text-xs bg-stone-200 px-2 py-0.5 rounded">
            {process.env.NEXT_PUBLIC_APP_URL}/menu/{restaurant.slug}/[table]
          </span>
        </div>
      )}

      {/* Tables grid */}
      {tables.length === 0 ? (
        <div className="bg-white border border-dashed border-stone-300 rounded-xl p-16 text-center">
          <QrCode size={40} className="text-stone-300 mx-auto mb-4" />
          <p className="text-stone-500 mb-2">No tables yet</p>
          <p className="text-stone-400 text-sm">Add tables above to generate QR codes for each one.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {tables.map(table => (
            <div key={table.id} className="bg-white border border-stone-200 rounded-xl p-4 text-center group">
              <div className="mb-3">
                {qrUrls[table.id] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={qrUrls[table.id]} alt={`QR for table ${table.table_number}`}
                    className="w-full max-w-[140px] mx-auto rounded-lg" />
                ) : (
                  <div className="w-full aspect-square max-w-[140px] mx-auto bg-stone-100 rounded-lg flex items-center justify-center">
                    <QrCode size={32} className="text-stone-300" />
                  </div>
                )}
              </div>
              <div className="font-display text-xl font-bold text-stone-900 mb-3">
                {table.table_number}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => downloadQr(table.id, table.table_number)}
                  className="flex-1 flex items-center justify-center gap-1 border border-stone-200 rounded-lg py-1.5 text-xs text-stone-600 hover:bg-stone-50 transition-colors"
                >
                  <Download size={12} /> Save
                </button>
                <button
                  onClick={() => deleteTable(table.id, table.table_number)}
                  className="p-1.5 border border-stone-200 rounded-lg text-stone-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
