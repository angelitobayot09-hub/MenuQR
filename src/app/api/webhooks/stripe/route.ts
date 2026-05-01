import { NextRequest, NextResponse } from 'next/server'

/**
 * DEMO MODE
 *
 * The real version verifies a Stripe webhook signature and updates an order's
 * payment_status when payments succeed. With Stripe disabled in the demo we
 * just acknowledge the request so the route compiles and answers without
 * crashing if hit.
 */
export async function POST(_req: NextRequest) {
  return NextResponse.json({ received: true, demo: true })
}
