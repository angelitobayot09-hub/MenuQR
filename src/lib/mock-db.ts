/**
 * In-memory database that mimics Supabase's query API surface.
 * Persists across reloads via localStorage. Browser-only.
 *
 * This powers the demo mode so the app runs end-to-end with no backend.
 */

import type {
  Restaurant, MenuCategory, MenuItem, RestaurantTable,
  Order, OrderItem, OrderStatus, PaymentStatus,
} from './supabase-types'

// ─────────────────────────────────────────
// Storage
// ─────────────────────────────────────────

type DB = {
  users: { id: string; email: string; full_name: string | null }[]
  currentUserId: string | null
  restaurants: Restaurant[]
  menu_categories: MenuCategory[]
  menu_items: MenuItem[]
  restaurant_tables: RestaurantTable[]
  orders: Order[]
  order_items: OrderItem[]
}

const STORAGE_KEY = 'menuqr-mockdb-v1'

function isBrowser() {
  return typeof window !== 'undefined' && typeof localStorage !== 'undefined'
}

function uid() {
  // RFC4122-ish; good enough for a demo
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

let memoryDB: DB | null = null

function loadDB(): DB {
  if (memoryDB) return memoryDB
  if (!isBrowser()) {
    memoryDB = emptyDB()
    return memoryDB
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      memoryDB = JSON.parse(raw) as DB
      return memoryDB
    }
  } catch {}
  memoryDB = seedDB()
  saveDB()
  return memoryDB
}

function saveDB() {
  if (!isBrowser() || !memoryDB) return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryDB))
  } catch {}
  // Notify subscribers (realtime)
  emitChange()
}

export function resetDB() {
  memoryDB = seedDB()
  saveDB()
}

function emptyDB(): DB {
  return {
    users: [],
    currentUserId: null,
    restaurants: [],
    menu_categories: [],
    menu_items: [],
    restaurant_tables: [],
    orders: [],
    order_items: [],
  }
}

// ─────────────────────────────────────────
// Seed data
// ─────────────────────────────────────────

function seedDB(): DB {
  const userId = uid()
  const restaurantId = uid()

  const cats = [
    { id: uid(), name: 'Starters', sort_order: 0 },
    { id: uid(), name: 'Mains', sort_order: 1 },
    { id: uid(), name: 'Sides', sort_order: 2 },
    { id: uid(), name: 'Desserts', sort_order: 3 },
    { id: uid(), name: 'Drinks', sort_order: 4 },
  ]

  const items: { name: string; description: string; price: number; cat: number; popular?: boolean; image_url?: string }[] = [
    // Starters
    { name: 'Bruschetta al Pomodoro', description: 'Toasted sourdough, vine tomatoes, basil, garlic, olive oil', price: 9.5, cat: 0, popular: true, image_url: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=400' },
    { name: 'Caesar Salad', description: 'Baby romaine, white anchovy, parmesan, sourdough crouton', price: 11, cat: 0, image_url: 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=400' },
    { name: 'Burrata & Peach', description: 'Stracciatella, grilled peach, prosciutto, balsamic', price: 14, cat: 0, popular: true, image_url: 'https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?w=400' },

    // Mains
    { name: 'Margherita Pizza', description: 'San Marzano, fior di latte, basil, extra virgin olive oil', price: 16, cat: 1, popular: true, image_url: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=400' },
    { name: 'Truffle Tagliatelle', description: 'Hand-cut pasta, black truffle, parmesan, brown butter', price: 22, cat: 1, popular: true, image_url: 'https://images.unsplash.com/photo-1611270629569-8b357cb88da9?w=400' },
    { name: 'Pan-seared Salmon', description: 'Crispy skin, lemon caper butter, charred broccolini', price: 26, cat: 1, image_url: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400' },
    { name: 'Ribeye Steak Frites', description: '10oz dry-aged ribeye, hand-cut fries, peppercorn jus', price: 34, cat: 1, image_url: 'https://images.unsplash.com/photo-1546964124-0cce460f38ef?w=400' },
    { name: 'Mushroom Risotto', description: 'Carnaroli rice, wild mushroom medley, parmigiano', price: 19, cat: 1, image_url: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=400' },

    // Sides
    { name: 'Truffle Fries', description: 'Hand-cut, truffle oil, parmesan, chive', price: 8, cat: 2, popular: true, image_url: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400' },
    { name: 'Charred Broccolini', description: 'Lemon, chili flake, garlic', price: 7, cat: 2 },
    { name: 'House Sourdough', description: 'Cultured butter, sea salt', price: 5, cat: 2 },

    // Desserts
    { name: 'Tiramisu', description: 'Espresso-soaked ladyfingers, mascarpone, cocoa', price: 10, cat: 3, popular: true, image_url: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400' },
    { name: 'Olive Oil Cake', description: 'Citrus, vanilla mascarpone, candied orange', price: 9, cat: 3, image_url: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400' },

    // Drinks
    { name: 'Negroni', description: 'Gin, Campari, sweet vermouth, orange peel', price: 13, cat: 4, image_url: 'https://images.unsplash.com/photo-1575023782549-62ca0d244b39?w=400' },
    { name: 'Aperol Spritz', description: 'Aperol, prosecco, soda, orange', price: 11, cat: 4, popular: true, image_url: 'https://images.unsplash.com/photo-1560148218-1a83060f7b32?w=400' },
    { name: 'Espresso Martini', description: 'Vodka, fresh espresso, coffee liqueur', price: 13, cat: 4 },
    { name: 'Sparkling Water', description: 'San Pellegrino, lemon', price: 4, cat: 4 },
  ]

  const now = new Date()
  const isoNow = now.toISOString()

  const restaurant: Restaurant = {
    id: restaurantId,
    owner_id: userId,
    name: "Bella's Kitchen",
    slug: 'bellas-kitchen',
    description: 'Modern Italian. Wood-fired everything.',
    logo_url: null,
    accent_color: '#f97316',
    currency: 'USD',
    stripe_account_id: null,
    is_active: true,
    created_at: isoNow,
  }

  const menuCategories: MenuCategory[] = cats.map(c => ({
    id: c.id,
    restaurant_id: restaurantId,
    name: c.name,
    sort_order: c.sort_order,
    created_at: isoNow,
  }))

  const menuItems: MenuItem[] = items.map((it, i) => ({
    id: uid(),
    restaurant_id: restaurantId,
    category_id: cats[it.cat].id,
    name: it.name,
    description: it.description,
    price: it.price,
    image_url: it.image_url || null,
    is_available: true,
    is_popular: !!it.popular,
    sort_order: i,
    created_at: isoNow,
  }))

  const tables: RestaurantTable[] = ['1', '2', '3', '4', '5', '6', '7', '8', 'Bar', 'Patio-A'].map(t => ({
    id: uid(),
    restaurant_id: restaurantId,
    table_number: t,
    qr_code_url: null,
    created_at: isoNow,
  }))

  // Seed a handful of recent orders so dashboards aren't empty
  const orders: Order[] = []
  const orderItems: OrderItem[] = []

  const recentItemPicks = [
    [0, 3, 11], // bruschetta + margherita + tiramisu
    [4, 8, 14], // tagliatelle + truffle fries + aperol
    [3, 8, 15], // margherita + fries + espresso martini
    [2, 6, 11], // burrata + ribeye + tiramisu
    [4, 9],     // tagliatelle + broccolini
  ]

  recentItemPicks.forEach((picks, idx) => {
    const orderId = uid()
    const tableNum = tables[idx % tables.length].table_number
    const tableId = tables[idx % tables.length].id

    const minutesAgo = (idx + 1) * 18
    const orderTime = new Date(now.getTime() - minutesAgo * 60_000)
    const created = orderTime.toISOString()

    let subtotal = 0
    const itemsForOrder: OrderItem[] = picks.map(p => {
      const mi = menuItems[p]
      const qty = p === 8 ? 2 : 1 // double up the fries
      subtotal += mi.price * qty
      return {
        id: uid(),
        order_id: orderId,
        item_id: mi.id,
        name: mi.name,
        price: mi.price,
        quantity: qty,
        notes: null,
        created_at: created,
      }
    })

    const tax = +(subtotal * 0.08).toFixed(2)
    const total = +(subtotal + tax).toFixed(2)

    const statuses: OrderStatus[] = ['completed', 'completed', 'preparing', 'ready', 'pending']
    const paymentStatuses: PaymentStatus[] = ['paid', 'paid', 'unpaid', 'unpaid', 'unpaid']

    orders.push({
      id: orderId,
      restaurant_id: restaurantId,
      table_id: tableId,
      table_number: tableNum,
      status: statuses[idx],
      payment_status: paymentStatuses[idx],
      subtotal,
      tax,
      total,
      customer_name: ['Maya', 'Jordan', null, 'Priya', null][idx],
      customer_email: null,
      notes: idx === 1 ? 'No nuts please — allergy' : null,
      stripe_payment_intent_id: null,
      created_at: created,
      updated_at: created,
    })
    orderItems.push(...itemsForOrder)
  })

  return {
    users: [{ id: userId, email: 'demo@menuqr.app', full_name: 'Demo Owner' }],
    currentUserId: userId,
    restaurants: [restaurant],
    menu_categories: menuCategories,
    menu_items: menuItems,
    restaurant_tables: tables,
    orders,
    order_items: orderItems,
  }
}

// ─────────────────────────────────────────
// Realtime pub/sub
// ─────────────────────────────────────────

type ChangeListener = () => void
const listeners = new Set<ChangeListener>()

function emitChange() {
  listeners.forEach(l => {
    try { l() } catch {}
  })
}

export function subscribe(listener: ChangeListener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// Sync across tabs
if (isBrowser()) {
  window.addEventListener('storage', e => {
    if (e.key === STORAGE_KEY) {
      memoryDB = null // force reload from storage
      emitChange()
    }
  })
}

// ─────────────────────────────────────────
// Query builder
// ─────────────────────────────────────────

type FilterOp = 'eq' | 'neq' | 'gte' | 'lte' | 'gt' | 'lt' | 'in'
type Filter = { op: FilterOp; col: string; val: unknown }
type Sort = { col: string; ascending: boolean }

type Result<T> = { data: T | null; error: { message: string; code?: string } | null }

// Note: We don't `implements PromiseLike<...>` because TypeScript's strict
// signature for `then` is fiddly to satisfy. Structural duck-typing — i.e.
// having a `.then` method — is enough for `await` to work.
class QueryBuilder<T = any> {
  private op: 'select' | 'insert' | 'update' | 'delete' = 'select'
  private selectCols = '*'
  private filters: Filter[] = []
  private sorts: Sort[] = []
  private limitN?: number
  private wantSingle = false
  private payload: any = undefined
  private isAfterMutation = false // when chaining .insert().select()
  private mutatedRows: any[] = []

  constructor(private table: keyof DB) {}

  select(cols = '*'): this {
    this.selectCols = cols
    if (this.op !== 'insert' && this.op !== 'update') {
      this.op = 'select'
    } else {
      this.isAfterMutation = true
    }
    return this
  }

  insert(payload: any): this {
    this.op = 'insert'
    this.payload = payload
    return this
  }

  update(payload: any): this {
    this.op = 'update'
    this.payload = payload
    return this
  }

  delete(): this {
    this.op = 'delete'
    return this
  }

  eq(col: string, val: unknown): this { this.filters.push({ op: 'eq', col, val }); return this }
  neq(col: string, val: unknown): this { this.filters.push({ op: 'neq', col, val }); return this }
  gte(col: string, val: unknown): this { this.filters.push({ op: 'gte', col, val }); return this }
  lte(col: string, val: unknown): this { this.filters.push({ op: 'lte', col, val }); return this }
  gt(col: string, val: unknown): this { this.filters.push({ op: 'gt', col, val }); return this }
  lt(col: string, val: unknown): this { this.filters.push({ op: 'lt', col, val }); return this }
  in(col: string, vals: unknown[]): this { this.filters.push({ op: 'in', col, val: vals }); return this }

  order(col: string, opts: { ascending?: boolean } = {}): this {
    this.sorts.push({ col, ascending: opts.ascending !== false })
    return this
  }

  limit(n: number): this { this.limitN = n; return this }

  single(): this { this.wantSingle = true; return this }

  // Allow `await query` to resolve
  then<TR1 = Result<T>, TR2 = never>(
    onfulfilled?: ((value: Result<T>) => TR1 | PromiseLike<TR1>) | null | undefined,
    onrejected?: ((reason: any) => TR2 | PromiseLike<TR2>) | null | undefined,
  ): Promise<TR1 | TR2> {
    return Promise.resolve(this.execute()).then(onfulfilled, onrejected)
  }

  // Synchronously execute against the in-memory DB
  private execute(): Result<T> {
    const db = loadDB()
    const rowsRef = db[this.table] as any[]

    try {
      let result: any

      if (this.op === 'select') {
        const filtered = applyFiltersSortsLimit(rowsRef, this.filters, this.sorts, this.limitN)
        const enriched = enrichRelations(filtered, this.selectCols, db)
        result = this.wantSingle
          ? (enriched[0] ?? null)
          : enriched
        if (this.wantSingle && result == null) {
          return { data: null, error: { message: 'No rows found', code: 'PGRST116' } }
        }
        return { data: result as T, error: null }
      }

      if (this.op === 'insert') {
        const inputs = Array.isArray(this.payload) ? this.payload : [this.payload]
        const inserted = inputs.map((input: any) => {
          const row: any = {
            ...input,
            id: input.id || uid(),
            created_at: input.created_at || new Date().toISOString(),
          }
          // Default fields for known tables
          if (this.table === 'orders') {
            row.updated_at = row.updated_at || row.created_at
            row.status = row.status || 'pending'
            row.payment_status = row.payment_status || 'unpaid'
          }
          if (this.table === 'restaurants') {
            row.is_active = row.is_active !== false
            row.currency = row.currency || 'USD'
            row.accent_color = row.accent_color || '#f97316'
          }
          if (this.table === 'menu_items') {
            row.is_available = row.is_available !== false
            row.is_popular = !!row.is_popular
            row.sort_order = row.sort_order ?? rowsRef.length
          }
          if (this.table === 'menu_categories') {
            row.sort_order = row.sort_order ?? rowsRef.length
          }
          // Enforce uniqueness on restaurant_tables (restaurant_id + table_number)
          if (this.table === 'restaurant_tables') {
            const dup = (rowsRef as RestaurantTable[]).some(
              t => t.restaurant_id === row.restaurant_id && t.table_number === row.table_number,
            )
            if (dup) throw new Error(`unique constraint: table_number "${row.table_number}" already exists`)
          }
          rowsRef.push(row)
          return row
        })
        saveDB()
        this.mutatedRows = inserted
        if (this.isAfterMutation) {
          // .insert(payload).select().single() / .select()
          if (this.wantSingle) {
            return { data: enrichRelations([inserted[0]], this.selectCols, db)[0] as T, error: null }
          }
          return { data: enrichRelations(inserted, this.selectCols, db) as T, error: null }
        }
        return { data: (Array.isArray(this.payload) ? inserted : inserted[0]) as T, error: null }
      }

      if (this.op === 'update') {
        const matched = applyFiltersSortsLimit(rowsRef, this.filters, this.sorts, this.limitN)
        matched.forEach(row => {
          Object.assign(row, this.payload)
          if ('updated_at' in row) {
            row.updated_at = new Date().toISOString()
          }
        })
        saveDB()
        this.mutatedRows = matched
        if (this.isAfterMutation) {
          if (this.wantSingle) {
            return { data: enrichRelations([matched[0]], this.selectCols, db)[0] as T, error: null }
          }
          return { data: enrichRelations(matched, this.selectCols, db) as T, error: null }
        }
        return { data: matched as T, error: null }
      }

      if (this.op === 'delete') {
        const toDelete = new Set(applyFiltersSortsLimit(rowsRef, this.filters, this.sorts, this.limitN).map((r: any) => r.id))
        const remaining = rowsRef.filter((r: any) => !toDelete.has(r.id))
        ;(db[this.table] as any[]).length = 0
        ;(db[this.table] as any[]).push(...remaining)
        saveDB()
        return { data: null as T, error: null }
      }

      return { data: null as T, error: null }
    } catch (e: any) {
      return { data: null, error: { message: e?.message || 'Mock DB error' } }
    }
  }
}

function applyFiltersSortsLimit<T extends Record<string, any>>(
  rows: T[], filters: Filter[], sorts: Sort[], limitN?: number,
): T[] {
  let out = rows.filter(row => filters.every(f => matchFilter(row, f)))
  if (sorts.length) {
    out = [...out].sort((a, b) => {
      for (const s of sorts) {
        const av = a[s.col]
        const bv = b[s.col]
        if (av === bv) continue
        const cmp = av < bv ? -1 : 1
        return s.ascending ? cmp : -cmp
      }
      return 0
    })
  }
  if (typeof limitN === 'number') out = out.slice(0, limitN)
  return out
}

function matchFilter(row: Record<string, any>, f: Filter): boolean {
  const v = row[f.col]
  switch (f.op) {
    case 'eq':  return v === f.val
    case 'neq': return v !== f.val
    case 'gte': return v >= (f.val as any)
    case 'lte': return v <= (f.val as any)
    case 'gt':  return v >  (f.val as any)
    case 'lt':  return v <  (f.val as any)
    case 'in':  return Array.isArray(f.val) && (f.val as unknown[]).includes(v)
  }
}

/**
 * Handle relational selects like "*, order_items(*)" by attaching matching child rows.
 * Supports a single level of nesting which is all the app uses.
 */
function enrichRelations<T extends Record<string, any>>(rows: T[], selectCols: string, db: DB): T[] {
  if (!selectCols || selectCols === '*') return rows

  // Parse out related-table specs: e.g. "*, order_items(*)" → ['order_items']
  const parts = selectCols.split(',').map(s => s.trim()).filter(Boolean)
  const relations: { name: string }[] = []
  for (const p of parts) {
    const m = p.match(/^([a-z_]+)\((.*)\)$/i)
    if (m) relations.push({ name: m[1] })
  }
  if (!relations.length) return rows

  return rows.map(row => {
    const enriched: any = { ...row }
    for (const rel of relations) {
      const childTable = db[rel.name as keyof DB]
      if (!Array.isArray(childTable)) continue
      // Detect FK convention: order → order_items via `order_id`
      const fk = guessForeignKey(rel.name)
      enriched[rel.name] = (childTable as any[]).filter(c => c[fk] === row.id)
    }
    return enriched
  })
}

function guessForeignKey(relatedTable: string): string {
  // order_items → order_id ; menu_items → menu_item_id (not used);
  // For our schema only order_items is needed; convert table → singular_id
  if (relatedTable === 'order_items') return 'order_id'
  if (relatedTable === 'menu_items') return 'menu_item_id'
  if (relatedTable === 'menu_categories') return 'menu_category_id'
  if (relatedTable === 'restaurant_tables') return 'restaurant_table_id'
  // Fallback
  return relatedTable.replace(/s$/, '') + '_id'
}

// ─────────────────────────────────────────
// Auth (mock)
// ─────────────────────────────────────────

type AuthUser = { id: string; email: string; user_metadata?: { full_name?: string } }

async function signUp({ email, password, options }: { email: string; password: string; options?: { data?: { full_name?: string } } }) {
  void password // not validated in demo
  const db = loadDB()
  let user = db.users.find(u => u.email === email)
  if (!user) {
    user = { id: uid(), email, full_name: options?.data?.full_name || null }
    db.users.push(user)
  }
  db.currentUserId = user.id
  saveDB()
  const authUser: AuthUser = {
    id: user.id,
    email: user.email,
    user_metadata: { full_name: user.full_name || undefined },
  }
  return { data: { user: authUser, session: { access_token: 'demo' } }, error: null }
}

async function signInWithPassword({ email, password }: { email: string; password: string }) {
  void password
  const db = loadDB()
  let user = db.users.find(u => u.email === email)
  if (!user) {
    // Be friendly in demo: auto-create on sign in too
    user = { id: uid(), email, full_name: null }
    db.users.push(user)
  }
  db.currentUserId = user.id
  saveDB()
  const authUser: AuthUser = { id: user.id, email: user.email, user_metadata: {} }
  return { data: { user: authUser, session: { access_token: 'demo' } }, error: null }
}

async function signOut() {
  const db = loadDB()
  db.currentUserId = null
  saveDB()
  return { error: null }
}

async function getUser() {
  const db = loadDB()
  if (!db.currentUserId) {
    // For frictionless demo: auto-attach the seed user when nothing is set
    const fallback = db.users[0]
    if (fallback) {
      db.currentUserId = fallback.id
      saveDB()
    } else {
      return { data: { user: null }, error: null }
    }
  }
  const u = db.users.find(x => x.id === db.currentUserId)
  if (!u) return { data: { user: null }, error: null }
  const authUser: AuthUser = { id: u.id, email: u.email, user_metadata: { full_name: u.full_name || undefined } }
  return { data: { user: authUser }, error: null }
}

// ─────────────────────────────────────────
// Realtime channel (mock)
// ─────────────────────────────────────────

type Channel = {
  on: (event: string, opts: any, cb: () => void) => Channel
  subscribe: () => Channel
  __cleanup?: () => void
}

function channel(_name: string): Channel {
  let unsub: (() => void) | null = null
  let cb: (() => void) | null = null
  const ch: Channel = {
    on(_event, _opts, fn) {
      cb = fn
      return ch
    },
    subscribe() {
      if (cb) {
        unsub = subscribe(cb)
      }
      ch.__cleanup = () => { if (unsub) unsub() }
      return ch
    },
  }
  return ch
}

function removeChannel(ch: Channel) {
  if (ch && ch.__cleanup) ch.__cleanup()
}

// ─────────────────────────────────────────
// Public API: a Supabase-shaped client
// ─────────────────────────────────────────

export const mockClient = {
  from<T = any>(table: string) {
    return new QueryBuilder<T>(table as keyof DB)
  },
  auth: {
    signUp,
    signInWithPassword,
    signOut,
    getUser,
  },
  channel,
  removeChannel,
}

export type MockClient = typeof mockClient
