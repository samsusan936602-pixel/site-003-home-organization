'use client';

import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { useEffect } from 'react';
import { useCart } from '@/lib/store/cart';

export function CheckoutSuccessClient() {
  const clear = useCart((state) => state.clear);
  useEffect(() => { clear(); }, [clear]);
  return <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6"><CheckCircle2 size={42} className="mx-auto text-success" aria-hidden="true" /><p className="section-kicker mt-6">Order received</p><h1 className="mt-3 text-4xl font-semibold tracking-[-.045em]">Thank you for your order.</h1><p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-muted">Payment was completed securely. We will review availability and send fulfillment updates to the email address provided at checkout.</p><Link href="/shop" className="mt-8 inline-block text-sm font-semibold text-primary hover:text-primary-hover">Continue shopping</Link></div>;
}
