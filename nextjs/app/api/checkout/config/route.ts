import { NextResponse } from 'next/server';
import { getStripePublishableKey } from '@/lib/stripe-public';

export const runtime = 'nodejs';

export function GET() {
  const publishableKey = getStripePublishableKey();
  if (!publishableKey) return NextResponse.json({ error: 'Secure checkout is unavailable.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  return NextResponse.json({ publishableKey }, { headers: { 'Cache-Control': 'no-store' } });
}
