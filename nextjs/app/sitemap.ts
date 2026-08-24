import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';
import { allProducts } from '@/lib/data';
import { absoluteUrl } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = [
    '/', '/shop', '/about', '/guides', '/returns', '/refund', '/shipping',
    '/order-issues', '/warranty', '/review-policy', '/privacy', '/terms', '/accessibility', '/contact',
  ];
  return [
    ...staticPaths.map((path) => ({ url: absoluteUrl(path), changeFrequency: path === '/' || path === '/shop' ? 'weekly' as const : 'monthly' as const, priority: path === '/' ? 1 : path === '/shop' ? .9 : .6 })),
    ...siteConfig.categories.map((category) => ({ url: absoluteUrl(`/shop?cat=${category.slug}`), changeFrequency: 'weekly' as const, priority: .75 })),
    ...allProducts.map((product) => ({ url: absoluteUrl(`/product/${product.id}`), changeFrequency: 'monthly' as const, priority: .7 })),
  ];
}
