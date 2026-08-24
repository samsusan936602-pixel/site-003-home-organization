import React from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ProductsResponse } from '@/lib/api/client';
import type { Product } from '@/lib/api/types';

const navigation = vi.hoisted(() => ({
  params: new URLSearchParams(),
  replace: vi.fn(),
}));

const getProducts = vi.hoisted(() => vi.fn());

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: navigation.replace }),
  useSearchParams: () => navigation.params,
}));

vi.mock('@/lib/api/client', () => ({
  api: { getProducts },
  ApiError: class ApiError extends Error {},
}));

vi.mock('@/components/animations/RevealOnScroll', () => ({
  RevealOnScroll: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@/components/product/ProductCard', () => ({
  ProductCard: ({ product }: { product: Product }) => <article>{product.title}</article>,
}));

import { ShopClient } from '@/components/shop/ShopClient';
import { generateMetadata } from '@/app/shop/page';

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

function product(title: string): Product {
  return {
    id: title.toLowerCase(),
    title,
    slug: title.toLowerCase(),
    description: `${title} description`,
    longDescription: `${title} long description`,
    price: 10,
    images: ['https://example.com/one.jpg', 'https://example.com/two.jpg'],
    category: 'Kitchen & Pantry',
    categorySlug: 'kitchen',
    tags: [],
    rating: 4,
    reviewCount: 0,
    variants: [{ id: 'default', title: 'Default', price: 10, available: true }],
    materials: ['Steel'],
    specs: {},
    shippingInfo: 'Static snapshot',
    returnsInfo: 'See returns policy',
    reviews: [],
  };
}

function response(title: string): ProductsResponse {
  return {
    products: [product(title)],
    count: 1,
    total: 120,
    filters: {
      active: { category: null, sort: 'featured', q: null, limit: null },
      categories: [],
      sorts: [],
    },
  };
}

describe('ShopClient request ordering', () => {
  beforeEach(() => {
    navigation.params = new URLSearchParams('q=alpha');
    navigation.replace.mockReset();
    getProducts.mockReset();
  });

  afterEach(cleanup);

  it('keeps the newer request loading when the aborted older request settles', async () => {
    const first = deferred<ProductsResponse>();
    const second = deferred<ProductsResponse>();
    getProducts.mockImplementationOnce((_params, options: { signal: AbortSignal }) => {
      options.signal.addEventListener('abort', () => {
        const error = new Error('aborted');
        error.name = 'AbortError';
        first.reject(error);
      });
      return first.promise;
    }).mockReturnValueOnce(second.promise);

    const view = render(<ShopClient />);
    await waitFor(() => expect(getProducts).toHaveBeenCalledTimes(1));
    navigation.params = new URLSearchParams('q=beta');
    view.rerender(<ShopClient />);
    await waitFor(() => expect(getProducts).toHaveBeenCalledTimes(2));
    await act(async () => { await Promise.resolve(); });

    expect(screen.getByText('Checking the catalog…')).toBeTruthy();
    act(() => second.resolve(response('Beta bin')));
    expect(await screen.findByText('Beta bin')).toBeTruthy();
  });

  it('does not let an older late response overwrite the latest products', async () => {
    const first = deferred<ProductsResponse>();
    const second = deferred<ProductsResponse>();
    getProducts.mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);

    const view = render(<ShopClient />);
    await waitFor(() => expect(getProducts).toHaveBeenCalledTimes(1));
    navigation.params = new URLSearchParams('q=beta');
    view.rerender(<ShopClient />);
    await waitFor(() => expect(getProducts).toHaveBeenCalledTimes(2));

    act(() => second.resolve(response('Beta bin')));
    expect(await screen.findByText('Beta bin')).toBeTruthy();
    act(() => first.resolve(response('Alpha basket')));
    await waitFor(() => expect(screen.queryByText('Alpha basket')).toBeNull());
    expect(screen.getByText('Beta bin')).toBeTruthy();
  });
});

describe('shop URL and metadata behavior', () => {
  afterEach(cleanup);

  it('preserves cat, sort, and q when replacing one URL filter', async () => {
    navigation.params = new URLSearchParams('cat=kitchen&sort=rating&q=bin');
    navigation.replace.mockReset();
    getProducts.mockResolvedValue(response('Kitchen bin'));
    render(<ShopClient />);
    fireEvent.change(screen.getByLabelText('Sort'), { target: { value: 'price-low' } });
    expect(navigation.replace).toHaveBeenCalledWith('/shop?cat=kitchen&sort=price-low&q=bin', { scroll: false });
  });

  it('uses the singular product label for a one-item result', async () => {
    navigation.params = new URLSearchParams('q=velvet');
    navigation.replace.mockReset();
    getProducts.mockResolvedValue(response('Velvet hanger'));
    render(<ShopClient />);
    expect(await screen.findByText('1 product')).toBeTruthy();
    expect(screen.queryByText('1 products')).toBeNull();
  });

  it('noindexes searches and canonicalizes them to the valid category', async () => {
    const metadata = await generateMetadata({ searchParams: Promise.resolve({ cat: 'kitchen', q: 'bins' }) });
    expect(metadata.robots).toEqual({ index: false, follow: true });
    expect(metadata.alternates?.canonical).toBe('https://ramireztrade.com/shop?cat=kitchen');
  });

  it('canonicalizes searches without a valid category to /shop', async () => {
    const metadata = await generateMetadata({ searchParams: Promise.resolve({ cat: 'unknown', q: 'bins' }) });
    expect(metadata.robots).toEqual({ index: false, follow: true });
    expect(metadata.alternates?.canonical).toBe('https://ramireztrade.com/shop');
  });

  it('noindexes a repeated q parameter as a search', async () => {
    const metadata = await generateMetadata({ searchParams: Promise.resolve({ q: ['bins', 'shelves'] }) });
    expect(metadata.robots).toEqual({ index: false, follow: true });
    expect(metadata.alternates?.canonical).toBe('https://ramireztrade.com/shop');
  });

  it('keeps a category-only page indexable with its category canonical', async () => {
    const metadata = await generateMetadata({ searchParams: Promise.resolve({ cat: 'garage' }) });
    expect(metadata.robots).toBeUndefined();
    expect(metadata.alternates?.canonical).toBe('https://ramireztrade.com/shop?cat=garage');
  });
});
