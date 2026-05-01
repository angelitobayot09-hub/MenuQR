# MenuQR — Digital Menus & QR Ordering for Restaurants

A lightweight, $20/month alternative to Square and Toast. Customers scan a QR code, browse your menu, and place orders directly from their phone. No app download. No hardware required.

---

## Demo mode (active)

This build runs end-to-end without Supabase or Stripe. A seeded restaurant
("Bella's Kitchen") and sample orders live in `localStorage`, so the customer
flow, dashboard, menu editor, tables/QR codes, and analytics all work
immediately on `npm run dev`.

To present:

```bash
npm install     # if you haven't already
npm run dev
```

Then open <http://localhost:3000>:

- **/** — marketing site, "See a live demo menu" → customer ordering view
- **/menu/bellas-kitchen/1** — customer-facing QR menu (table 1)
- **/auth/login** — click "Use demo account →" to land on the populated dashboard
- **/dashboard** — orders / menu / tables / analytics / settings

The sidebar has a "Reset demo data" button to restore the seeded state between runs.

To switch back to real Supabase + Stripe later: replace `mockClient` in
`src/lib/supabase.ts` with `createClient(...)` and fill in `.env.local`.

---

## Tech Stack

| Layer | Choice |
|-------|--------|
| Framework | Next.js 14 (App Router) |
| Database + Auth | Supabase (Postgres + Realtime) |
| Payments | Stripe Connect |
| Styling | Tailwind CSS |
| State | Zustand (cart) |
| QR generation | qrcode.js |
| Hosting | Vercel (recommended) |

---

## Getting Started

### 1. Clone and install

```bash
git clone https://github.com/angelitobayot09-hub/MenuQR.git
cd MenuQR
npm install
```

### 2. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. In the SQL editor, run the full contents of `supabase-schema.sql`
3. Copy your project URL and anon key from **Settings → API**

### 3. Set up Stripe

1. Create a Stripe account at [stripe.com](https://stripe.com)
2. Go to **Developers → API keys**
3. Copy your publishable and secret keys
4. For webhooks (local dev): install [Stripe CLI](https://stripe.com/docs/stripe-cli) and run:
   ```bash
   stripe listen --forward-to localhost:3000/api/webhooks/stripe
   ```

### 4. Configure environment

```bash
cp .env.local.example .env.local
```

Fill in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...  # Server-side only

NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 5. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx                    # Marketing homepage
│   ├── auth/
│   │   ├── login/page.tsx          # Login
│   │   └── signup/page.tsx         # Sign up
│   ├── dashboard/
│   │   ├── layout.tsx              # Sidebar nav
│   │   ├── page.tsx                # Overview + live orders
│   │   ├── orders/page.tsx         # Order management
│   │   ├── menu/page.tsx           # Menu editor
│   │   ├── tables/page.tsx         # Tables + QR generation
│   │   ├── analytics/page.tsx      # Revenue + top items
│   │   └── settings/page.tsx       # Restaurant profile
│   ├── menu/
│   │   └── [slug]/[table]/
│   │       ├── page.tsx            # Server component (SSR)
│   │       └── menu-client.tsx     # Full customer ordering UI
│   └── api/
│       ├── create-payment-intent/route.ts
│       └── webhooks/stripe/route.ts
├── lib/
│   ├── supabase.ts                 # Client + TypeScript types
│   ├── cart-store.ts               # Zustand cart (persisted)
│   └── utils.ts                    # Helpers
└── styles/
    └── globals.css
```

---

## Customer Flow

1. Diner sits at table, scans QR code on table tent
2. Menu loads at `/menu/[restaurant-slug]/[table-number]`
3. Browse categories, tap items to add to cart
4. Tap floating cart → confirm order → optional name/notes
5. Order fires to kitchen dashboard in real time
6. Staff see order under **Orders → New**, advance status
7. Payment collected at table (cash or via future Stripe integration)

---

## Restaurant Onboarding

1. Sign up at `/auth/signup`
2. Go to **Settings** → add restaurant name, logo, brand color
3. Go to **Menu** → create categories and add items
4. Go to **Tables & QR** → add tables, download QR PDFs
5. Print QR codes and place on tables
6. Start taking orders via the **Orders** dashboard

---

## Deployment

### Vercel (recommended)

```bash
npm i -g vercel
vercel
```

Set all environment variables in the Vercel dashboard under **Settings → Environment Variables**.

### Stripe webhooks (production)

In the Stripe dashboard, add a webhook endpoint:
- URL: `https://your-domain.com/api/webhooks/stripe`
- Events: `payment_intent.succeeded`, `payment_intent.payment_failed`

---

## Pricing Model

| Plan | Price | What's included |
|------|-------|----------------|
| Starter | Free | Digital menu (view only), 30 items, 1 QR |
| Pro | $20/mo | Unlimited items, QR ordering, payments, 20 tables |
| Growth | $49/mo | Multi-location, staff roles, analytics, custom branding |

**Payment fees**: Standard Stripe rate (2.9% + $0.30). Zero platform markup.

---

## Roadmap

- [ ] Stripe payment at table (Apple Pay / Google Pay)
- [ ] AI menu import from photo/PDF
- [ ] Kitchen display system (KDS) view
- [ ] Waitlist / reservation system
- [ ] SMS order status notifications
- [ ] Multi-language menu support
- [ ] Loyalty points / repeat customer tracking

---

## License

MIT
