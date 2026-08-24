'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ProductCard } from '@/components/product/ProductCard';
import { buttonVariants } from '@/components/ui/Button';
import { api } from '@/lib/api/client';
import type { Product } from '@/lib/api/types';

export function FeaturedProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    api.getProducts({ sort: 'featured', limit: 4 }, { signal: controller.signal })
      .then((response) => setProducts(response.products))
      .catch((reason: unknown) => {
        if ((reason as Error).name !== 'AbortError') setError('Featured products could not be loaded.');
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4" aria-live="polite">
        {loading ? Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="aspect-[3/5] rounded-xl bg-surface skeleton-shimmer" aria-label="Loading product" />
        )) : null}
        {error ? <p className="col-span-full rounded-xl border border-border bg-elevated p-5 text-sm text-danger">{error}</p> : null}
        {!loading && !error ? products.map((product, index) => (
          <ProductCard key={product.id} product={product} priority={index < 2} />
        )) : null}
      </div>
      <div className="mt-8 flex justify-end">
        <Link href="/shop" className={buttonVariants({ variant: 'outline' })}>View all 120</Link>
      </div>
    </div>
  );
}
