-- MenuQR Database Schema
-- Run this in your Supabase SQL editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─────────────────────────────────────────
-- RESTAURANTS
-- ─────────────────────────────────────────
create table restaurants (
  id          uuid primary key default uuid_generate_v4(),
  owner_id    uuid references auth.users(id) on delete cascade not null,
  name        text not null,
  slug        text unique not null,         -- used in QR URLs: /menu/[slug]/[table]
  description text,
  logo_url    text,
  accent_color text default '#f97316',      -- brand color for the menu page
  currency    text default 'USD',
  stripe_account_id text,                   -- Stripe Connect account
  is_active   boolean default true,
  created_at  timestamptz default now()
);

-- ─────────────────────────────────────────
-- MENU CATEGORIES
-- ─────────────────────────────────────────
create table menu_categories (
  id            uuid primary key default uuid_generate_v4(),
  restaurant_id uuid references restaurants(id) on delete cascade not null,
  name          text not null,
  sort_order    int default 0,
  created_at    timestamptz default now()
);

-- ─────────────────────────────────────────
-- MENU ITEMS
-- ─────────────────────────────────────────
create table menu_items (
  id            uuid primary key default uuid_generate_v4(),
  restaurant_id uuid references restaurants(id) on delete cascade not null,
  category_id   uuid references menu_categories(id) on delete set null,
  name          text not null,
  description   text,
  price         numeric(10,2) not null,
  image_url     text,
  is_available  boolean default true,
  is_popular    boolean default false,
  sort_order    int default 0,
  created_at    timestamptz default now()
);

-- ─────────────────────────────────────────
-- TABLES
-- ─────────────────────────────────────────
create table restaurant_tables (
  id            uuid primary key default uuid_generate_v4(),
  restaurant_id uuid references restaurants(id) on delete cascade not null,
  table_number  text not null,             -- e.g. "1", "A3", "Bar"
  qr_code_url   text,                      -- stored QR image URL
  created_at    timestamptz default now(),
  unique(restaurant_id, table_number)
);

-- ─────────────────────────────────────────
-- ORDERS
-- ─────────────────────────────────────────
create type order_status as enum ('pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled');
create type payment_status as enum ('unpaid', 'paid', 'refunded');

create table orders (
  id              uuid primary key default uuid_generate_v4(),
  restaurant_id   uuid references restaurants(id) on delete cascade not null,
  table_id        uuid references restaurant_tables(id) on delete set null,
  table_number    text,                    -- denormalized for display
  status          order_status default 'pending',
  payment_status  payment_status default 'unpaid',
  subtotal        numeric(10,2) not null default 0,
  tax             numeric(10,2) not null default 0,
  total           numeric(10,2) not null default 0,
  customer_name   text,
  customer_email  text,
  notes           text,
  stripe_payment_intent_id text,
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

-- ─────────────────────────────────────────
-- ORDER ITEMS
-- ─────────────────────────────────────────
create table order_items (
  id          uuid primary key default uuid_generate_v4(),
  order_id    uuid references orders(id) on delete cascade not null,
  item_id     uuid references menu_items(id) on delete set null,
  name        text not null,               -- snapshot at time of order
  price       numeric(10,2) not null,      -- snapshot at time of order
  quantity    int not null default 1,
  notes       text,
  created_at  timestamptz default now()
);

-- ─────────────────────────────────────────
-- ROW LEVEL SECURITY
-- ─────────────────────────────────────────

alter table restaurants enable row level security;
alter table menu_categories enable row level security;
alter table menu_items enable row level security;
alter table restaurant_tables enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

-- Restaurants: owners can CRUD their own
create policy "owners manage restaurants"
  on restaurants for all
  using (auth.uid() = owner_id);

-- Public read for active restaurants (for customer menu pages)
create policy "public read active restaurants"
  on restaurants for select
  using (is_active = true);

-- Menu categories & items: owner full access
create policy "owners manage categories"
  on menu_categories for all
  using (restaurant_id in (select id from restaurants where owner_id = auth.uid()));

create policy "public read categories"
  on menu_categories for select
  using (true);

create policy "owners manage items"
  on menu_items for all
  using (restaurant_id in (select id from restaurants where owner_id = auth.uid()));

create policy "public read available items"
  on menu_items for select
  using (true);

-- Tables: owner full access, public can read for QR
create policy "owners manage tables"
  on restaurant_tables for all
  using (restaurant_id in (select id from restaurants where owner_id = auth.uid()));

create policy "public read tables"
  on restaurant_tables for select
  using (true);

-- Orders: owners see their restaurant's orders; anyone can insert
create policy "owners view restaurant orders"
  on orders for select
  using (restaurant_id in (select id from restaurants where owner_id = auth.uid()));

create policy "owners update orders"
  on orders for update
  using (restaurant_id in (select id from restaurants where owner_id = auth.uid()));

create policy "public create orders"
  on orders for insert
  with check (true);

-- Order items: follow order access
create policy "owners view order items"
  on order_items for select
  using (order_id in (
    select id from orders where restaurant_id in (
      select id from restaurants where owner_id = auth.uid()
    )
  ));

create policy "public create order items"
  on order_items for insert
  with check (true);

-- ─────────────────────────────────────────
-- REALTIME
-- ─────────────────────────────────────────
-- Enable realtime for live order dashboard
alter publication supabase_realtime add table orders;
alter publication supabase_realtime add table order_items;

-- ─────────────────────────────────────────
-- INDEXES
-- ─────────────────────────────────────────
create index on menu_items(restaurant_id, is_available);
create index on orders(restaurant_id, status, created_at desc);
create index on restaurant_tables(restaurant_id);
create unique index on restaurants(slug);
