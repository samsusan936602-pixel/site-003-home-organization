'use client';

import { SearchX } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { RevealOnScroll } from '@/components/animations/RevealOnScroll';
import { ProductCard } from '@/components/product/ProductCard';
import { buttonVariants } from '@/components/ui/Button';
import { api, ApiError, type ProductsResponse } from '@/lib/api/client';
import type { ProductSort } from '@/lib/api/query-products';

const validSorts: ProductSort[] = ['featured', 'price-low', 'price-high', 'rating'];

export function ShopClient() {
  const params = useSearchParams();
  const router = useRouter();
  const category = params.get('cat') || undefined;
  const rawSort = params.get('sort');
  const sort = validSorts.includes(rawSort as ProductSort) ? rawSort as ProductSort : 'featured';
  const query = params.get('q')?.trim() || undefined;
  const [data, setData] = useState<ProductsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const requestSequence = useRef(0);

  useEffect(() => {
    const controller = new AbortController();
    const requestId = ++requestSequence.current;
    setLoading(true);
    setError('');
    api.getProducts({ category, sort, q: query }, { signal: controller.signal })
      .then((response) => {
        if (requestSequence.current === requestId) setData(response);
      })
      .catch((reason: unknown) => {
        if (requestSequence.current === requestId && (reason as Error).name !== 'AbortError') {
          setError(reason instanceof ApiError ? reason.message : 'The catalog could not be loaded.');
        }
      })
      .finally(() => {
        if (requestSequence.current === requestId) setLoading(false);
      });
    return () => {
      if (requestSequence.current === requestId) requestSequence.current += 1;
      controller.abort();
    };
  }, [category, sort, query]);

  const updateParam = useCallback((key: 'cat' | 'sort' | 'q', value?: string) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value); else next.delete(key);
    if (key === 'cat' && !value) next.delete('cat');
    router.replace(`/shop${next.size ? `?${next.toString()}` : ''}`, { scroll: false });
  }, [params, router]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <RevealOnScroll>
        <nav aria-label="Breadcrumb" className="text-xs text-muted"><Link href="/" className="link-underline">Home</Link><span className="px-2" aria-hidden="true">/</span><span>Shop</span>{category ? <><span className="px-2" aria-hidden="true">/</span><span>{data?.filters.categories.find((item) => item.slug === category)?.name ?? category}</span></> : null}</nav>
        <div className="mt-5 flex flex-col justify-between gap-6 border-b border-border pb-8 md:flex-row md:items-end">
          <div><h1 className="text-4xl font-semibold tracking-[-.045em] sm:text-5xl">{query ? `Results for “${query}”` : 'Storage for every working room.'}</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted">Compare dimensions, photos, and practical fit across the full 120-product catalog.</p></div>
          <label className="flex min-w-52 flex-col gap-2 text-xs font-semibold uppercase tracking-[.1em] text-muted">Sort
            <select value={sort} onChange={(event) => updateParam('sort', event.target.value)} className="input-brand bg-elevated text-sm font-normal normal-case tracking-normal text-ink">
              {(data?.filters.sorts ?? [
                { value: 'featured', label: 'Featured' }, { value: 'price-low', label: 'Price: low to high' }, { value: 'price-high', label: 'Price: high to low' }, { value: 'rating', label: 'Top rated' },
              ]).map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </label>
        </div>
      </RevealOnScroll>

      <div className="mt-7 flex gap-2 overflow-x-auto pb-2" aria-label="Product categories">
        <button type="button" onClick={() => updateParam('cat')} aria-pressed={!category} className={`shrink-0 rounded-full border px-4 py-2 text-sm transition-colors ${!category ? 'border-ink bg-ink text-paper' : 'border-border bg-elevated hover:border-primary'}`}>All rooms <span className="ml-1 opacity-60">{data?.total ?? 120}</span></button>
        {(data?.filters.categories ?? []).map((item) => <button key={item.slug} type="button" onClick={() => updateParam('cat', item.slug)} aria-pressed={category === item.slug} className={`shrink-0 rounded-full border px-4 py-2 text-sm transition-colors ${category === item.slug ? 'border-ink bg-ink text-paper' : 'border-border bg-elevated hover:border-primary'}`}>{item.name} <span className="ml-1 opacity-60">{item.count}</span></button>)}
      </div>

      <div className="mt-8 flex items-center justify-between gap-4 text-sm text-muted" aria-live="polite"><p>{loading ? 'Checking the catalog…' : `${data?.count ?? 0} ${(data?.count ?? 0) === 1 ? 'product' : 'products'}`}</p>{query ? <button type="button" className="link-underline text-ink" onClick={() => updateParam('q')}>Clear search</button> : null}</div>

      {loading ? <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 sm:gap-5">{Array.from({ length: 8 }, (_, index) => <div key={index} className="aspect-[3/5] rounded-xl bg-surface skeleton-shimmer" />)}</div> : null}
      {!loading && error ? <div role="alert" className="mt-10 border border-danger/30 bg-elevated p-8"><h2 className="text-xl font-semibold">We could not apply those filters.</h2><p className="mt-2 text-sm text-muted">{error}</p><Link href="/shop" className={`${buttonVariants()} mt-5`}>Reset filters</Link></div> : null}
      {!loading && !error && data?.products.length === 0 ? <div className="mt-10 flex min-h-72 flex-col items-center justify-center border border-border bg-surface px-5 text-center"><SearchX size={30} className="text-primary" aria-hidden="true" /><h2 className="mt-5 text-2xl font-semibold">No products match this combination.</h2><p className="mt-2 max-w-md text-sm text-muted">Try another room or remove the search term.</p><Link href="/shop" className={`${buttonVariants({ variant: 'outline' })} mt-6`}>View all products</Link></div> : null}
      {!loading && !error && data?.products.length ? <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 sm:gap-5">{data.products.map((product, index) => <ProductCard key={product.id} product={product} priority={index < 4} />)}</div> : null}
    </div>
  );
}
