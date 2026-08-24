'use client';

import { Check, Minus, Plus, RotateCcw, ShieldCheck, Star, Truck } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { RevealOnScroll } from '@/components/animations/RevealOnScroll';
import { Button } from '@/components/ui/Button';
import { siteConfig } from '@/config/site';
import type { Product } from '@/lib/api/types';
import { formatUSD } from '@/lib/format';
import { useCart } from '@/lib/store/cart';
import { useUI } from '@/lib/store/ui';

export function ProductDetails({ product }: { product: Product }) {
  const initialVariant = Math.max(0, product.variants.findIndex((variant) => variant.available));
  const [variantIndex, setVariantIndex] = useState(initialVariant);
  const [imageIndex, setImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const add = useCart((state) => state.add);
  const setCart = useUI((state) => state.setCart);
  const variant = product.variants[variantIndex];
  const price = variant?.price ?? product.price;
  const showRating = product.rating > 0 && product.reviewCount > 0;
  const details = useMemo(() => [...Object.entries(product.specs), ...(product.materials.length ? [['Materials', product.materials.join(', ')]] : [])], [product]);

  function addToCart() {
    if (!variant?.available) return;
    add({ productId: product.id, title: product.title, price, image: product.images[0], qty: quantity, variant: variant.title });
    setCart(true);
  }

  return <div className="mx-auto max-w-7xl px-4 py-8 pb-24 sm:px-6 lg:py-14">
    <nav aria-label="Breadcrumb" className="mb-6 text-xs text-muted"><Link href="/" className="hover:text-ink">Home</Link><span className="px-2" aria-hidden="true">/</span><Link href={`/shop?cat=${product.categorySlug}`} className="hover:text-ink">{product.category}</Link><span className="px-2" aria-hidden="true">/</span><span className="line-clamp-1 inline">{product.title}</span></nav>
    <div className="grid gap-9 lg:grid-cols-[1.08fr_.92fr] lg:gap-14">
      <div className="grid gap-3 sm:grid-cols-[76px_1fr]">
        <div className="order-2 flex gap-2 overflow-x-auto sm:order-1 sm:flex-col">{product.images.map((image, index) => <button key={image} type="button" onClick={() => setImageIndex(index)} aria-label={`View image ${index + 1} of ${product.title}`} aria-pressed={imageIndex === index} className={`relative aspect-square w-16 shrink-0 overflow-hidden rounded-lg border-2 bg-surface sm:w-[76px] ${imageIndex === index ? 'border-primary' : 'border-transparent'}`}><Image src={image} alt="" fill sizes="76px" className="object-cover" /></button>)}</div>
        <div className="relative order-1 aspect-square overflow-hidden rounded-xl bg-surface sm:order-2"><Image src={product.images[imageIndex]} alt={`${product.title}, view ${imageIndex + 1}`} fill priority sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover" /><span className="glass absolute bottom-3 right-3 rounded-md px-2 py-1 text-xs">{imageIndex + 1} / {product.images.length}</span></div>
      </div>
      <div className="lg:sticky lg:top-28 lg:h-fit">
        <p className="text-xs font-semibold uppercase tracking-[.16em] text-primary">{product.category}</p><h1 className="mt-3 text-3xl font-semibold tracking-[-.045em] sm:text-4xl">{product.title}</h1>
        {showRating ? <div className="mt-4 flex items-center gap-2 text-sm"><Star size={16} fill="currentColor" className="text-warning" aria-hidden="true" /><span className="font-semibold">{product.rating.toFixed(1)}</span><a href="#reviews" className="text-muted hover:text-ink">{product.reviewCount} reviews</a></div> : null}
        <div className="mt-6 flex items-baseline gap-3"><p className="text-2xl font-semibold">{formatUSD(price)}</p>{product.compareAtPrice && product.compareAtPrice > price ? <p className="text-sm text-muted line-through">{formatUSD(product.compareAtPrice)}</p> : null}</div>
        <p className="mt-5 text-sm leading-7 text-muted">{product.description}</p>
        {product.variants.length > 1 ? <fieldset className="mt-7"><legend className="text-sm font-semibold">Choose an option</legend><div className="mt-3 flex flex-wrap gap-2">{product.variants.map((item, index) => <button key={item.id} type="button" disabled={!item.available} onClick={() => setVariantIndex(index)} aria-pressed={variantIndex === index} className={`min-h-11 rounded-md border px-4 text-sm ${variantIndex === index ? 'border-primary bg-primary text-white' : 'border-border bg-elevated'} disabled:cursor-not-allowed disabled:opacity-40`}>{item.title}</button>)}</div></fieldset> : null}
        <div className="mt-7 flex flex-col gap-3 sm:flex-row"><div className="flex shrink-0 items-center self-start border border-border bg-elevated"><button type="button" onClick={() => setQuantity(Math.max(1, quantity - 1))} className="grid size-11 place-items-center" aria-label="Decrease quantity"><Minus size={16} aria-hidden="true" /></button><span className="w-8 text-center text-sm" aria-live="polite">{quantity}</span><button type="button" onClick={() => setQuantity(quantity + 1)} className="grid size-11 place-items-center" aria-label="Increase quantity"><Plus size={16} aria-hidden="true" /></button></div><Button onClick={addToCart} disabled={!variant?.available} fullWidth>Add to cart</Button></div>
        <div className="mt-6 grid gap-3 border-t border-border pt-5 text-xs text-muted sm:grid-cols-3">{[[Truck, 'Free US shipping over $50'], [RotateCcw, `${siteConfig.shipping.returnsWindowDays}-day return request window`], [ShieldCheck, 'Secure checkout with Stripe']].map(([Icon, copy]) => { const SignalIcon = Icon as typeof Truck; return <div key={String(copy)} className="flex gap-2"><SignalIcon size={16} className="shrink-0 text-accent" aria-hidden="true" /><span>{String(copy)}</span></div>; })}</div>
      </div>
    </div>
    <RevealOnScroll className="mt-16 grid gap-8 border-t border-border pt-12 lg:grid-cols-2"><section><h2 className="text-2xl font-semibold">Why it made the catalog</h2><p className="mt-4 text-sm leading-7 text-muted">{product.longDescription}</p><ul className="mt-6 space-y-3 text-sm">{product.tags.slice(0, 4).map((tag) => <li key={tag} className="flex items-center gap-2"><Check size={16} className="text-accent" aria-hidden="true" />{tag}</li>)}</ul></section><section className="bg-surface p-6"><h2 className="text-2xl font-semibold">Product details</h2><dl className="mt-6 divide-y divide-border">{details.map(([label, value]) => <div key={label} className="grid grid-cols-[.8fr_1.2fr] gap-4 py-3 text-sm"><dt className="text-muted">{label}</dt><dd className="font-medium">{value}</dd></div>)}</dl></section></RevealOnScroll>
    <RevealOnScroll className="mt-16 border-t border-border pt-12">
      <section id="reviews" className="scroll-mt-28">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="text-2xl font-semibold">Customer reviews</h2>
          <Link href="/review-policy" className="link-underline text-sm text-primary">How review sourcing works</Link>
        </div>
        {product.reviews.length ? (
          <div className="mt-7 grid gap-4 md:grid-cols-2">
            {product.reviews.map((review) => (
              <article key={review.id} className="card-brand p-6">
                <div className="flex gap-1 text-warning" aria-label={`${review.rating} out of 5 stars`}>
                  {Array.from({ length: review.rating }, (_, index) => <Star key={index} size={14} fill="currentColor" aria-hidden="true" />)}
                </div>
                <h3 className="mt-4 font-semibold">{review.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{review.body}</p>
                <p className="mt-5 text-xs text-muted">{review.author}{review.location ? ` · ${review.location}` : ''}{review.verified ? ' · Verified on source marketplace' : ''}</p>
              </article>
            ))}
          </div>
        ) : <p className="mt-4 text-sm text-muted">No traceable review is published for this product yet.</p>}
      </section>
    </RevealOnScroll>
  </div>;
}
