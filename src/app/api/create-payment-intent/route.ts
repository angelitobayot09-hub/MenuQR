import { NextRequest, NextResponse } from 'next/server'

/**
 * DEMO MODE
 *
 * In a production build this route creates a Stripe PaymentIntent and
 * persists the client secret on the order. For the presentation demo we
 * short-circuit it: there is no Stripe account configured, so we simply
 * return a fake client secret. The customer-facing menu doesn't currently
 * call this endpoint (orders are pay-at-the-table), so this is mostly a
 * compilable placeholder.
 */
export async function POST(req: NextRequest) {
  try {
    const { orderId } = await req.json().catch(() => ({ orderId: null }))
    return NextResponse.json({
      clientSecret: 'demo_secret_not_real',
      orderId,
      demo: true,
      message:
        'Stripe is disabled in demo mode. Wire up STRIPE_SECRET_KEY to enable real payments.',
    })
  } catch {
    return NextResponse.json(
      { error: 'Failed to create payment intent (demo mode)' },
      { status: 500 },
    )
  }
}
