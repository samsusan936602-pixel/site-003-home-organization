import { NextResponse } from 'next/server';
import { buildCheckoutOrder } from '@/lib/checkout';
import { siteConfig } from '@/config/site';
import { createEmbeddedCheckoutParams } from '@/lib/stripe-session';
import { getStripe } from '@/lib/stripe';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const payload: unknown = await request.json();
    const items = (payload as { items?: unknown })?.items;
    const order = buildCheckoutOrder(items);
    const session = await getStripe().checkout.sessions.create(createEmbeddedCheckoutParams(order, siteConfig.company.productionUrl));
    if (!session.client_secret) throw new Error('Stripe Checkout session has no client secret.');
    return NextResponse.json({ clientSecret: session.client_secret }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    const message = error instanceof Error && /Cart|quantity|unavailable/i.test(error.message) ? error.message : 'Unable to start checkout. Please try again.';
    return NextResponse.json({ error: message }, { status: 400, headers: { 'Cache-Control': 'no-store' } });
  }
}
