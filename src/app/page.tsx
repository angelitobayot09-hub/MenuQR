'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Check, QrCode, Zap, CreditCard, BarChart3, ChefHat, ArrowRight, Star } from 'lucide-react'

const FEATURES = [
  {
    icon: QrCode,
    title: 'QR ordering in minutes',
    desc: 'Print a QR code, place it on the table. Customers scan and order — no app download needed.',
  },
  {
    icon: Zap,
    title: 'Real-time kitchen view',
    desc: 'Orders appear instantly on any device. No more shouting across the restaurant.',
  },
  {
    icon: CreditCard,
    title: 'Pay at the table',
    desc: 'Apple Pay, Google Pay, card — powered by Stripe. Zero platform fee on transactions.',
  },
  {
    icon: BarChart3,
    title: 'Simple analytics',
    desc: 'See your top items, busiest hours, and revenue trends — all in one clean dashboard.',
  },
  {
    icon: ChefHat,
    title: 'Easy menu management',
    desc: 'Add items, set prices, toggle availability. Done in minutes, no tech skills needed.',
  },
  {
    icon: Star,
    title: 'Your brand, not ours',
    desc: 'Custom colors, logo, and layout. Customers see your restaurant, not our product.',
  },
]

const COMPETITORS = [
  { name: 'Square for Restaurants', price: '$60–165/mo', hardware: true, contract: false },
  { name: 'Toast POS', price: '$110–165/mo', hardware: true, contract: true },
  { name: 'Lightspeed', price: '$200+/mo', hardware: true, contract: true },
  { name: 'MenuQR', price: '$20/mo', hardware: false, contract: false, isUs: true },
]

export default function HomePage() {
  const [billingAnnual, setBillingAnnual] = useState(false)

  return (
    <div className="min-h-screen bg-stone-50">
      {/* ── Nav ── */}
      <nav className="sticky top-0 z-50 bg-stone-50/90 backdrop-blur border-b border-stone-200">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
              <QrCode size={16} className="text-white" />
            </div>
            <span className="font-display text-xl font-bold text-stone-900">MenuQR</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-stone-600">
            <a href="#features" className="hover:text-stone-900 transition-colors">Features</a>
            <a href="#pricing" className="hover:text-stone-900 transition-colors">Pricing</a>
            <a href="#how-it-works" className="hover:text-stone-900 transition-colors">How it works</a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/auth/login" className="text-sm text-stone-600 hover:text-stone-900 transition-colors">
              Sign in
            </Link>
            <Link
              href="/auth/signup"
              className="text-sm bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors font-medium"
            >
              Start free
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="max-w-6xl mx-auto px-4 pt-20 pb-24 text-center">
        <div className="inline-flex items-center gap-2 bg-orange-50 border border-orange-200 text-orange-700 text-sm px-4 py-1.5 rounded-full mb-8">
          <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse-soft"></span>
          No hardware. No lock-in. No nonsense.
        </div>
        <h1 className="font-display text-5xl md:text-7xl text-stone-900 leading-tight mb-6">
          Your menu.<br />
          <span className="text-orange-500 italic">On every table.</span>
        </h1>
        <p className="text-xl text-stone-500 max-w-2xl mx-auto mb-10 leading-relaxed">
          Replace $100+/month POS systems with a lightweight QR ordering system built for
          small restaurants. Customers scan, order, and pay — all from their phone.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/auth/signup"
            className="inline-flex items-center gap-2 bg-orange-500 text-white px-8 py-3.5 rounded-xl text-base font-medium hover:bg-orange-600 transition-all hover:scale-[1.02] active:scale-[0.99]"
          >
            Start free — no card needed
            <ArrowRight size={16} />
          </Link>
          <Link
            href="/menu/bellas-kitchen/1"
            className="inline-flex items-center gap-2 border border-stone-300 text-stone-700 px-8 py-3.5 rounded-xl text-base font-medium hover:bg-stone-100 transition-colors"
          >
            See a live demo menu
          </Link>
        </div>
        <p className="text-sm text-stone-400 mt-4">Setup takes under 1 hour · Free plan available · Cancel anytime</p>
      </section>

      {/* ── Social proof strip ── */}
      <section className="bg-stone-900 text-stone-100 py-10">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { value: '3 min', label: 'avg setup time' },
            { value: '$0', label: 'extra transaction fees' },
            { value: '0', label: 'hardware required' },
            { value: '24/7', label: 'uptime guarantee' },
          ].map(stat => (
            <div key={stat.label}>
              <div className="font-display text-4xl text-orange-400 mb-1">{stat.value}</div>
              <div className="text-sm text-stone-400">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="max-w-6xl mx-auto px-4 py-24">
        <h2 className="font-display text-4xl text-stone-900 text-center mb-4">
          Everything you need. Nothing you don't.
        </h2>
        <p className="text-center text-stone-500 mb-16 max-w-xl mx-auto">
          We stripped out the enterprise bloat and kept only what small restaurants actually use.
        </p>
        <div className="grid md:grid-cols-3 gap-6">
          {FEATURES.map((f) => (
            <div key={f.title} className="bg-white border border-stone-200 rounded-2xl p-6 hover:border-orange-200 hover:shadow-sm transition-all">
              <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center mb-4">
                <f.icon size={20} className="text-orange-500" />
              </div>
              <h3 className="font-semibold text-stone-900 mb-2">{f.title}</h3>
              <p className="text-sm text-stone-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Comparison ── */}
      <section className="bg-white border-y border-stone-200 py-24">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="font-display text-4xl text-stone-900 text-center mb-4">
            Stop overpaying for software you don't need
          </h2>
          <p className="text-center text-stone-500 mb-12">
            Square and Toast were built for enterprise chains. MenuQR was built for you.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-200">
                  <th className="text-left py-3 px-4 text-stone-500 font-normal">Product</th>
                  <th className="text-center py-3 px-4 text-stone-500 font-normal">Monthly cost</th>
                  <th className="text-center py-3 px-4 text-stone-500 font-normal">Hardware needed</th>
                  <th className="text-center py-3 px-4 text-stone-500 font-normal">Lock-in contract</th>
                </tr>
              </thead>
              <tbody>
                {COMPETITORS.map((c) => (
                  <tr
                    key={c.name}
                    className={`border-b border-stone-100 ${c.isUs ? 'bg-orange-50' : ''}`}
                  >
                    <td className="py-4 px-4 font-medium text-stone-900">
                      {c.name}
                      {c.isUs && (
                        <span className="ml-2 text-xs bg-orange-500 text-white px-2 py-0.5 rounded-full">us</span>
                      )}
                    </td>
                    <td className={`py-4 px-4 text-center font-semibold ${c.isUs ? 'text-orange-600' : 'text-stone-400'}`}>
                      {c.price}
                    </td>
                    <td className="py-4 px-4 text-center">
                      {c.hardware ? <span className="text-red-500 font-medium">Yes</span> : <span className="text-green-600 font-medium">No</span>}
                    </td>
                    <td className="py-4 px-4 text-center">
                      {c.contract ? <span className="text-red-500 font-medium">Yes</span> : <span className="text-green-600 font-medium">No</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section id="how-it-works" className="max-w-5xl mx-auto px-4 py-24">
        <h2 className="font-display text-4xl text-stone-900 text-center mb-16">
          Up and running in under an hour
        </h2>
        <div className="grid md:grid-cols-4 gap-6">
          {[
            { step: '01', title: 'Create your account', desc: 'Sign up, add your restaurant name and logo.' },
            { step: '02', title: 'Build your menu', desc: 'Add categories and items. Upload photos if you have them.' },
            { step: '03', title: 'Print QR codes', desc: 'Download a PDF of QR codes — one per table.' },
            { step: '04', title: 'Start taking orders', desc: 'Customers scan and order. You see it instantly.' },
          ].map((s) => (
            <div key={s.step} className="text-center">
              <div className="font-display text-5xl text-stone-200 mb-3">{s.step}</div>
              <h3 className="font-semibold text-stone-900 mb-2">{s.title}</h3>
              <p className="text-sm text-stone-500">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="pricing" className="bg-stone-900 py-24">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="font-display text-4xl text-white text-center mb-4">
            Simple, honest pricing
          </h2>
          <p className="text-center text-stone-400 mb-8">No surprises. No percentage of your sales. Just a flat monthly fee.</p>

          <div className="flex justify-center mb-12">
            <div className="flex items-center gap-3 bg-stone-800 rounded-full p-1">
              <button
                onClick={() => setBillingAnnual(false)}
                className={`px-5 py-2 rounded-full text-sm transition-all ${!billingAnnual ? 'bg-white text-stone-900 font-medium' : 'text-stone-400'}`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBillingAnnual(true)}
                className={`px-5 py-2 rounded-full text-sm transition-all ${billingAnnual ? 'bg-white text-stone-900 font-medium' : 'text-stone-400'}`}
              >
                Annual <span className="text-green-400 ml-1 text-xs">–20%</span>
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                name: 'Starter',
                desc: 'Digital menu only',
                price: 0,
                features: ['Digital menu page', 'Up to 30 items', '1 QR code', 'No ordering', 'No payments'],
                cta: 'Start free',
                href: '/auth/signup',
              },
              {
                name: 'Pro',
                desc: 'Full QR ordering',
                price: billingAnnual ? 16 : 20,
                features: ['Unlimited items', 'QR table ordering', 'Real-time kitchen view', 'Stripe payments', 'Up to 20 tables', 'Basic analytics'],
                cta: 'Start 14-day trial',
                href: '/auth/signup?plan=pro',
                featured: true,
              },
              {
                name: 'Growth',
                desc: 'Multi-location',
                price: billingAnnual ? 39 : 49,
                features: ['Everything in Pro', 'Multiple locations', 'Staff roles & logins', 'Custom branding', 'Revenue analytics', 'Priority support'],
                cta: 'Get Growth',
                href: '/auth/signup?plan=growth',
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`rounded-2xl p-6 ${plan.featured
                  ? 'bg-orange-500 text-white ring-2 ring-orange-400 scale-[1.02]'
                  : 'bg-stone-800 text-stone-100'
                }`}
              >
                <div className="mb-6">
                  <h3 className="font-semibold text-lg">{plan.name}</h3>
                  <p className={`text-sm mt-1 ${plan.featured ? 'text-orange-100' : 'text-stone-400'}`}>{plan.desc}</p>
                  <div className="flex items-baseline gap-1 mt-4">
                    <span className="text-4xl font-display font-bold">${plan.price}</span>
                    <span className={`text-sm ${plan.featured ? 'text-orange-100' : 'text-stone-400'}`}>/mo</span>
                  </div>
                  {billingAnnual && plan.price > 0 && (
                    <p className={`text-xs mt-1 ${plan.featured ? 'text-orange-100' : 'text-stone-500'}`}>
                      billed ${plan.price * 12}/year
                    </p>
                  )}
                </div>
                <ul className="space-y-2.5 mb-8">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <Check size={14} className={plan.featured ? 'text-orange-100' : 'text-green-400'} />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href={plan.href}
                  className={`block text-center py-2.5 rounded-xl text-sm font-medium transition-all ${
                    plan.featured
                      ? 'bg-white text-orange-600 hover:bg-orange-50'
                      : 'bg-stone-700 text-stone-100 hover:bg-stone-600'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
          <p className="text-center text-stone-500 text-sm mt-8">
            All plans include 2.9% + $0.30 Stripe processing — the standard rate, with no markup from us.
          </p>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h2 className="font-display text-5xl text-stone-900 mb-6">
          Ready to cut the cord on expensive POS?
        </h2>
        <p className="text-stone-500 mb-8 text-lg">
          Join hundreds of small restaurants saving $80–140/month with MenuQR.
        </p>
        <Link
          href="/auth/signup"
          className="inline-flex items-center gap-2 bg-orange-500 text-white px-10 py-4 rounded-xl text-lg font-medium hover:bg-orange-600 transition-all hover:scale-[1.02]"
        >
          Create your free account
          <ArrowRight size={18} />
        </Link>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-stone-200 py-8">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-stone-400">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-orange-500 rounded flex items-center justify-center">
              <QrCode size={12} className="text-white" />
            </div>
            <span className="font-display text-base text-stone-700">MenuQR</span>
          </div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-stone-700 transition-colors">Privacy</a>
            <a href="#" className="hover:text-stone-700 transition-colors">Terms</a>
            <a href="mailto:hello@menuqr.app" className="hover:text-stone-700 transition-colors">Contact</a>
          </div>
          <span>© {new Date().getFullYear()} MenuQR. All rights reserved.</span>
        </div>
      </footer>
    </div>
  )
}
