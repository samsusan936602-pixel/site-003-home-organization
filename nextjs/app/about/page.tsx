import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Images, Link2, Ruler } from 'lucide-react';
import { RevealOnScroll } from '@/components/animations/RevealOnScroll';
import { buttonVariants } from '@/components/ui/Button';
import { allProducts } from '@/lib/data';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata('About our selection process', 'How Organize Home narrowed 223 candidate listings to 120 practical storage products.', '/about', { image: allProducts[0].images[0] });

export default function AboutPage() {
  const image = allProducts.find((product) => product.categorySlug === 'closet')?.images[1] ?? allProducts[0].images[1];
  return <div><section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center"><RevealOnScroll><p className="section-kicker">About Organize Home</p><h1 className="text-5xl font-semibold tracking-[-.055em]">A smaller catalog with more useful evidence.</h1><div className="mt-7 space-y-4 text-base leading-7 text-muted"><p>Our first working catalog contained 223 listings from four Shopify stores. It gave us breadth, but it did not give every room the same depth or every shopper enough detail to compare.</p><p>We rebuilt the collection around six rooms, three source types, and one practical standard: each listing should make fit easier to judge before checkout. The result is 120 products—20 in every room.</p></div></RevealOnScroll><RevealOnScroll delay={.06} className="relative aspect-[5/4] overflow-hidden rounded-xl bg-surface"><Image src={image} alt="A selected storage product shown in use" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" /></RevealOnScroll></section><section id="standards" className="scroll-mt-28 border-y border-border bg-surface"><RevealOnScroll className="mx-auto max-w-7xl px-4 py-16 sm:px-6"><h2 className="text-3xl font-semibold tracking-[-.04em]">What earns a place in the catalog</h2><div className="mt-10 grid gap-5 md:grid-cols-3">{[[Ruler, 'Dimensions', 'A product keeps measurable specifications that help establish fit.'], [Images, 'Usable images', 'At least two clear images come from the same retained listing.'], [Link2, 'Source record', 'The source URL, external ID, and check dates stay in an internal audit file.']].map(([Icon, title, copy]) => { const ItemIcon = Icon as typeof Ruler; return <div key={String(title)} className="card-brand p-6"><ItemIcon size={23} className="text-primary" aria-hidden="true" /><h3 className="mt-5 text-lg font-semibold">{String(title)}</h3><p className="mt-2 text-sm leading-6 text-muted">{String(copy)}</p></div>; })}</div><Link href="/shop" className={`${buttonVariants()} mt-8`}>Browse the 120 products</Link></RevealOnScroll></section></div>;
}
