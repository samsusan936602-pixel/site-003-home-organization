import { NextResponse } from 'next/server';
import { claimCheckoutNotification, completeCheckoutNotification, releaseCheckoutNotification } from '@/lib/processed-checkouts';
import { sendOrderNotification } from '@/lib/order-notification';
import { getStripe } from '@/lib/stripe';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get('stripe-signature');
  if (!webhookSecret || !signature) return NextResponse.json({ error: 'Invalid webhook request.' }, { status: 400 });

  let event;
  try {
    event = getStripe().webhooks.constructEvent(await request.text(), signature, webhookSecret);
  } catch {
    return NextResponse.json({ error: 'Invalid webhook signature.' }, { status: 400 });
  }

  if (!['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(event.type)) {
    return NextResponse.json({ received: true });
  }

  const session = event.data.object;
  if (session.object !== 'checkout.session' || session.payment_status !== 'paid') return NextResponse.json({ received: true });
  if (!(await claimCheckoutNotification(session.id))) return NextResponse.json({ received: true });

  try {
    await sendOrderNotification(getStripe(), session);
    await completeCheckoutNotification(session.id);
  } catch {
    releaseCheckoutNotification(session.id);
    return NextResponse.json({ error: 'Order notification failed.' }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
