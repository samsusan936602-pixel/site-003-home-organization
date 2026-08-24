'use client';

import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/Button';
import { siteConfig } from '@/config/site';
import { formatUSD } from '@/lib/format';
import { cartTotal, useCart } from '@/lib/store/cart';

export function CartPageClient() {
  const items = useCart((state) => state.items);
  const remove = useCart((state) => state.remove);
  const updateQty = useCart((state) => state.updateQty);
  const subtotal = cartTotal(items);
  const shipping = subtotal >= siteConfig.shipping.freeShippingThreshold ? 0 : siteConfig.shipping.standardShippingRate;

  if (!items.length) {
    return <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6"><h1 className="text-4xl font-semibold tracking-[-.045em]">Your cart</h1><div className="mt-10 flex min-h-80 flex-col items-center justify-center border border-border bg-surface text-center"><ShoppingBag size={30} className="text-primary" aria-hidden="true" /><h2 className="mt-5 text-2xl font-semibold">Your cart is empty.</h2><p className="mt-2 text-sm text-muted">Start with a room that needs a clearer place for daily things.</p><Link href="/shop" className={`${buttonVariants()} mt-6`}>Continue shopping</Link></div></div>;
  }

  return <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6"><h1 className="text-4xl font-semibold tracking-[-.045em]">Your cart</h1><div className="mt-10 grid gap-8 lg:grid-cols-[1fr_340px]"><div className="space-y-4">{items.map((item) => <article key={`${item.productId}-${item.variant}`} className="grid grid-cols-[88px_1fr] gap-4 border-b border-border pb-5 sm:grid-cols-[112px_1fr]"><div className="relative aspect-square overflow-hidden rounded-lg bg-surface"><Image src={item.image} alt={item.title} fill sizes="112px" className="object-cover" /></div><div className="min-w-0"><div className="flex justify-between gap-3"><div><Link href={`/product/${item.productId}`} className="font-semibold hover:text-primary">{item.title}</Link><p className="mt-1 text-xs text-muted">{item.variant}</p></div><button type="button" onClick={() => remove(item.productId, item.variant)} className="h-10 rounded p-2 text-muted hover:bg-surface hover:text-danger" aria-label={`Remove ${item.title}`}><Trash2 size={17} aria-hidden="true" /></button></div><div className="mt-5 flex items-center justify-between"><div className="flex items-center border border-border bg-elevated"><button type="button" onClick={() => updateQty(item.productId, item.variant, item.qty - 1)} className="grid size-10 place-items-center" aria-label={`Decrease ${item.title} quantity`}><Minus size={15} aria-hidden="true" /></button><span className="w-8 text-center text-sm" aria-live="polite">{item.qty}</span><button type="button" onClick={() => updateQty(item.productId, item.variant, item.qty + 1)} className="grid size-10 place-items-center" aria-label={`Increase ${item.title} quantity`}><Plus size={15} aria-hidden="true" /></button></div><p className="font-semibold">{formatUSD(item.price * item.qty)}</p></div></div></article>)}</div><aside className="h-fit border border-border bg-surface p-6"><h2 className="text-xl font-semibold">Order summary</h2><dl className="mt-6 space-y-3 text-sm"><div className="flex justify-between"><dt>Subtotal</dt><dd>{formatUSD(subtotal)}</dd></div><div className="flex justify-between text-muted"><dt>US standard shipping</dt><dd>{shipping === 0 ? 'Free' : formatUSD(shipping)}</dd></div><div className="flex justify-between text-muted"><dt>Tax</dt><dd>Calculated securely at checkout</dd></div><div className="flex justify-between border-t border-border pt-4 text-base font-semibold"><dt>Estimated total before tax</dt><dd>{formatUSD(subtotal + shipping)}</dd></div></dl><Link href="/checkout" className={`${buttonVariants({ fullWidth: true })} mt-6`}>Secure checkout</Link><Link href="/shop" className="mt-4 block text-center text-sm text-muted hover:text-ink">Continue shopping</Link></aside></div></div>;
}
