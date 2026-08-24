'use client';

import { ShoppingBag, Star } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import type { Product } from '@/lib/api/types';
import { formatUSD } from '@/lib/format';
import { useCart } from '@/lib/store/cart';

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const add = useCart((state) => state.add);
  const showToast = useToast();
  const firstVariant = product.variants.find((variant) => variant.available);
  const secondImage = product.images[1];
  const currentPrice = firstVariant?.price ?? product.price;
  const showCompareAt = typeof product.compareAtPrice === 'number' && product.compareAtPrice > currentPrice;
  const showRating = product.reviewCount > 0 && product.rating > 0;

  function quickAdd() {
    if (!firstVariant) return;
    add({
      productId: product.id,
      title: product.title,
      price: currentPrice,
      image: product.images[0],
      qty: 1,
      variant: firstVariant.title,
    });
    showToast({ title: 'Added to cart', description: `${product.title} is ready in your cart.`, tone: 'success' });
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-elevated transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-primary/35 hover:shadow-lift">
      <div className="relative aspect-[4/5] overflow-hidden bg-surface">
        <Link href={`/product/${product.id}`} className="absolute inset-0 block" aria-label={`View ${product.title}`}>
          <Image
            src={product.images[0]}
            alt={product.title}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-[transform,opacity] duration-500 ease-out group-hover:scale-[1.025] group-hover:opacity-0"
          />
          {secondImage ? (
            <Image
              src={product.images[1]}
              alt={`${product.title}, alternate view`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover opacity-0 transition-[transform,opacity] duration-500 ease-out group-hover:scale-[1.025] group-hover:opacity-100"
            />
          ) : null}
        </Link>
        <div data-quick-add-overlay className="pointer-events-auto absolute inset-x-3 bottom-3 translate-y-0 opacity-100 transition-[opacity,transform] duration-300 md:pointer-events-none md:translate-y-2 md:opacity-0 md:group-hover:pointer-events-auto md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:pointer-events-auto md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100">
          <Button onClick={quickAdd} disabled={!firstVariant} fullWidth size="sm" className="shadow-lift">
            <ShoppingBag aria-hidden="true" size={16} />
            {firstVariant ? 'Quick add' : 'Unavailable'}
          </Button>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {product.badge ? <Badge className="mb-3 w-fit" tone="accent">{product.badge}</Badge> : null}
        <Link href={`/product/${product.id}`} className="line-clamp-2 font-display text-sm font-semibold leading-5 tracking-[-0.02em] text-ink transition-colors hover:text-primary-hover sm:text-base">
          {product.title}
        </Link>
        {showRating ? (
          <div className="mt-2 flex items-center gap-1.5 text-xs text-muted" aria-label={`${product.rating} out of 5 stars from ${product.reviewCount} reviews`}>
            <Star aria-hidden="true" size={14} className="fill-warning text-warning" />
            <span className="font-semibold text-ink">{product.rating.toFixed(1)}</span>
            <span>({product.reviewCount})</span>
          </div>
        ) : null}
        <div className="mt-auto flex flex-wrap items-baseline gap-2 pt-4">
          <span className="font-display text-base font-semibold text-ink">{formatUSD(currentPrice)}</span>
          {showCompareAt ? <span className="text-xs text-muted line-through">{formatUSD(product.compareAtPrice!)}</span> : null}
        </div>
      </div>
    </article>
  );
}
