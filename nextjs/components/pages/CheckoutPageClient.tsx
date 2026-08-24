'use client';

import Image from 'next/image';
import Link from 'next/link';
import { loadStripe, type Stripe } from '@stripe/stripe-js';
import { LockKeyhole } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { siteConfig } from '@/config/site';
import { formatUSD } from '@/lib/format';
import { cartTotal, type CartItem, useCart } from '@/lib/store/cart';

function EmbeddedCheckout({ items }: { items: CartItem[] }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const checkoutItems = useMemo(() => items.map(({ productId, variant, qty }) => ({ productId, variant, qty })), [items]);
  const checkoutKey = useMemo(() => JSON.stringify(checkoutItems), [checkoutItems]);

  useEffect(() => {
    if (!checkoutItems.length) return;
    let cancelled = false;
    let embeddedCheckout: Awaited<ReturnType<Stripe['createEmbeddedCheckoutPage']>> | undefined;

    async function mountCheckout() {
      try {
        setError(null);
        const configResponse = await fetch('/api/checkout/config', { cache: 'no-store' });
        const config = await configResponse.json() as { publishableKey?: string; error?: string };
        if (!configResponse.ok || !config.publishableKey) throw new Error(config.error ?? 'Secure checkout is unavailable.');
        const stripe = await loadStripe(config.publishableKey);
        if (!stripe || cancelled) return;
        const response = await fetch('/api/checkout/session', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ items: checkoutItems }),
        });
        const payload = await response.json() as { clientSecret?: string; error?: string };
        if (!response.ok || !payload.clientSecret) throw new Error(payload.error ?? 'Unable to start checkout.');
        embeddedCheckout = await stripe.createEmbeddedCheckoutPage({ clientSecret: payload.clientSecret });
        if (cancelled || !mountRef.current) return;
        embeddedCheckout.mount(mountRef.current);
      } catch (caught) {
        if (!cancelled) setError(caught instanceof Error ? caught.message : 'Unable to start checkout.');
      }
    }

    void mountCheckout();
    return () => {
      cancelled = true;
      embeddedCheckout?.destroy();
    };
  }, [checkoutItems, checkoutKey]);

  return <><div ref={mountRef} aria-label="Stripe secure checkout" />{error ? <p role="alert" className="mt-4 border border-danger/30 bg-surface p-4 text-sm text-danger">{error}</p> : null}</>;
}

export function CheckoutPageClient() {
  const items = useCart((state) => state.items);
  const subtotal = cartTotal(items);
  const shipping = subtotal >= siteConfig.shipping.freeShippingThreshold ? 0 : siteConfig.shipping.standardShippingRate;

  if (!items.length) {
    return <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6"><p className="section-kicker">Secure checkout</p><h1 className="mt-3 text-4xl font-semibold tracking-[-.045em]">Your cart is empty</h1><p className="mt-4 text-sm leading-6 text-muted">Add an item before starting checkout.</p><Link href="/shop" className="mt-7 inline-block text-sm font-semibold text-primary hover:text-primary-hover">Continue shopping</Link></div>;
  }

  return <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6"><div className="flex flex-col justify-between gap-4 border-b border-border pb-7 sm:flex-row sm:items-end"><div><p className="section-kicker">Secure checkout</p><h1 className="text-4xl font-semibold tracking-[-.045em]">Complete your order.</h1></div><Link href="/cart" className="text-sm text-primary hover:text-primary-hover">Return to cart</Link></div><div className="mt-6 flex items-start gap-3 border border-accent/30 bg-surface p-4 text-sm leading-6"><LockKeyhole size={19} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" /><p>Payment, email, US shipping address, and tax details are collected securely by Stripe. Sales tax is calculated at checkout. We ship only to US addresses.</p></div><div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]"><section className="min-w-0 border border-border bg-elevated p-3 sm:p-5"><EmbeddedCheckout items={items} /></section><aside className="h-fit border border-border bg-surface p-6"><h2 className="text-xl font-semibold">Order summary</h2><div className="mt-5 space-y-4">{items.map((item) => <div key={`${item.productId}-${item.variant}`} className="flex gap-3 text-sm"><div className="relative size-14 shrink-0 overflow-hidden rounded bg-elevated"><Image src={item.image} alt={item.title} fill sizes="56px" className="object-cover" /></div><div className="min-w-0 flex-1"><p className="line-clamp-2 font-medium">{item.title}</p><p className="mt-1 text-xs text-muted">{item.variant} · Qty {item.qty}</p></div><p className="font-semibold">{formatUSD(item.price * item.qty)}</p></div>)}</div><dl className="mt-6 space-y-3 border-t border-border pt-5 text-sm"><div className="flex justify-between"><dt>Subtotal</dt><dd>{formatUSD(subtotal)}</dd></div><div className="flex justify-between text-muted"><dt>US standard shipping</dt><dd>{shipping === 0 ? 'Free' : formatUSD(shipping)}</dd></div><div className="flex justify-between text-muted"><dt>Tax</dt><dd>Calculated by Stripe</dd></div><div className="flex justify-between border-t border-border pt-4 text-base font-semibold"><dt>Total before tax</dt><dd>{formatUSD(subtotal + shipping)}</dd></div></dl><p className="mt-5 text-xs leading-5 text-muted">Orders are processed within {siteConfig.shipping.processingBusinessDays} business days. Standard delivery is estimated at {siteConfig.shipping.deliveryBusinessDays.minimum}–{siteConfig.shipping.deliveryBusinessDays.maximum} business days after shipment.</p></aside></div></div>;
}
