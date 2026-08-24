import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductDetails } from '@/components/pages/ProductDetails';
import { allProducts } from '@/lib/data';
import { absoluteUrl } from '@/lib/seo';

type ProductPageProps = { params: Promise<{ id: string }> };

export function generateStaticParams() { return allProducts.map((product) => ({ id: product.id })); }

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = allProducts.find((item) => item.id === id);
  if (!product) return { title: 'Product not found', robots: { index: false, follow: true } };
  return { title: product.title, description: product.description, alternates: { canonical: absoluteUrl(`/product/${product.id}`) }, openGraph: { type: 'website', title: product.title, description: product.description, url: absoluteUrl(`/product/${product.id}`), images: [{ url: product.images[0], alt: product.title }] } };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = allProducts.find((item) => item.id === id);
  if (!product) notFound();
  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org', '@type': 'Product', name: product.title, description: product.description, image: product.images, sku: product.id,
    offers: { '@type': 'Offer', url: absoluteUrl(`/product/${product.id}`), priceCurrency: 'USD', price: product.price.toFixed(2), availability: product.variants.some((variant) => variant.available) ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' },
  };
  if (product.rating > 0 && product.reviewCount > 0) jsonLd.aggregateRating = { '@type': 'AggregateRating', ratingValue: product.rating, reviewCount: product.reviewCount };
  if (product.reviews.length) jsonLd.review = product.reviews.map((review) => ({ '@type': 'Review', author: { '@type': 'Person', name: review.author }, datePublished: review.date, name: review.title, reviewBody: review.body, reviewRating: { '@type': 'Rating', ratingValue: review.rating, bestRating: 5 } }));
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} /><ProductDetails product={product} /></>;
}
