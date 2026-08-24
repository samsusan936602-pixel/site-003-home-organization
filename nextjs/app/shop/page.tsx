import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ShopClient } from '@/components/shop/ShopClient';
import { siteConfig } from '@/config/site';
import { pageMetadata } from '@/lib/seo';

function firstSearchValue(value: string | string[] | undefined): string {
  const values = Array.isArray(value) ? value : [value];
  return values.find((item) => item?.trim())?.trim() ?? '';
}

export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const params = await searchParams;
  const requestedCategory = firstSearchValue(params.cat);
  const category = siteConfig.categories.some((item) => item.slug === requestedCategory) ? requestedCategory : '';
  const query = firstSearchValue(params.q);
  const suffix = [category && `${category} storage`, query && `“${query}”`].filter(Boolean).join(' · ');
  const canonicalPath = category ? `/shop?cat=${encodeURIComponent(category)}` : '/shop';
  return pageMetadata(
    suffix ? `${suffix} — Shop` : 'Shop all storage',
    'Compare 120 storage products across six practical rooms.',
    canonicalPath,
    { noIndex: Boolean(query) },
  );
}

export default function ShopPage() {
  return <Suspense fallback={<ShopLoadingGrid />}><ShopClient /></Suspense>;
}

function ShopLoadingGrid() {
  return <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6" aria-label="Loading shop"><div className="h-28 rounded-xl bg-surface skeleton-shimmer" /><div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{Array.from({ length: 8 }, (_, index) => <div key={index} className="aspect-[3/5] rounded-xl bg-surface skeleton-shimmer" />)}</div></div>;
}
