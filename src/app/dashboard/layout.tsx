'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { QrCode, LayoutDashboard, UtensilsCrossed, Table2, ShoppingBag, BarChart3, Settings, LogOut, RotateCcw } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { resetDB } from '@/lib/mock-db'
import { cn } from '@/lib/utils'

const NAV = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Overview' },
  { href: '/dashboard/orders', icon: ShoppingBag, label: 'Orders' },
  { href: '/dashboard/menu', icon: UtensilsCrossed, label: 'Menu' },
  { href: '/dashboard/tables', icon: Table2, label: 'Tables & QR' },
  { href: '/dashboard/analytics', icon: BarChart3, label: 'Analytics' },
  { href: '/dashboard/settings', icon: Settings, label: 'Settings' },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  return (
    <div className="flex h-screen bg-stone-50 overflow-hidden">
      {/* ── Sidebar ── */}
      <aside className="w-56 bg-stone-900 flex flex-col flex-shrink-0">
        <div className="p-5 flex items-center gap-2.5">
          <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
            <QrCode size={16} className="text-white" />
          </div>
          <span className="font-display text-xl text-white">MenuQR</span>
        </div>

        <nav className="flex-1 px-3 py-2 space-y-0.5">
          {NAV.map(item => {
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
                  active
                    ? 'bg-orange-500 text-white'
                    : 'text-stone-400 hover:text-stone-100 hover:bg-stone-800'
                )}
              >
                <item.icon size={16} />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="p-3 border-t border-stone-800 space-y-0.5">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-stone-400 hover:text-stone-100 hover:bg-stone-800 transition-colors"
          >
            <LogOut size={16} />
            Sign out
          </button>
          <button
            onClick={() => {
              if (confirm('Reset demo data? This restores the seeded restaurant, menu, tables, and orders.')) {
                resetDB()
                window.location.reload()
              }
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs text-stone-500 hover:text-stone-300 hover:bg-stone-800 transition-colors"
            title="Demo mode: restore seeded data"
          >
            <RotateCcw size={14} />
            Reset demo data
          </button>
        </div>
      </aside>

      {/* ── Main content ── */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}
