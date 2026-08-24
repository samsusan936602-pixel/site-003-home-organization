import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowDown, ArrowRight, Bath, ClipboardCheck, CookingPot, DoorOpen, Images,
  Link2, Mouse, RotateCcw, Ruler, ShieldCheck, Star, Truck, Wrench,
} from 'lucide-react';
import { RevealOnScroll } from '@/components/animations/RevealOnScroll';
import { FeaturedProducts } from '@/components/home/FeaturedProducts';
import { HeroActions } from '@/components/home/HeroActions';
import { buttonVariants } from '@/components/ui/Button';
import { siteConfig } from '@/config/site';
import { allProducts } from '@/lib/data';
import { sceneAlt, selectCategoryScenes, selectHeroScene, type HomeCategorySlug } from '@/lib/page-content';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata(
  'Thoughtful storage for useful rooms',
  'Browse 120 storage tools checked for clear dimensions, usable photos, and practical room fit.',
  '/',
  { image: selectHeroScene(allProducts).image },
);

const trustItems = [
  { icon: Truck, title: siteConfig.shipping.message, detail: 'Applies to US orders of $50 or more.' },
  { icon: ShieldCheck, title: 'Secure payment', detail: 'Payment details are collected securely by Stripe.' },
  { icon: RotateCcw, title: `${siteConfig.shipping.returnsWindowDays}-day returns`, detail: 'Request window starts at delivery.' },
  { icon: ClipboardCheck, title: '120 listings reviewed', detail: 'Images, dimensions, and source retained.' },
];

const categoryCopy = {
  kitchen: 'Reduce counter noise and make pantry staples easier to see.',
  bathroom: 'Give compact vanities, showers, and towels a clearer place.',
  closet: 'Set up a calmer landing zone for shoes, clothes, and daily carry.',
  garage: 'Keep tools and utility supplies visible, reachable, and off the floor.',
} as const;

const categoryIcons = { kitchen: CookingPot, bathroom: Bath, closet: DoorOpen, garage: Wrench } satisfies Record<HomeCategorySlug, typeof CookingPot>;
const categoryTiles = selectCategoryScenes(allProducts).map((scene) => {
  const category = siteConfig.categories.find((item) => item.slug === scene.slug)!;
  return { ...category, copy: categoryCopy[scene.slug], icon: categoryIcons[scene.slug], scene };
});

const guides = [
  { id: 'measure-a-cabinet', title: 'Measure a cabinet before you buy another bin', time: '4 min read', category: 'kitchen' },
  { id: 'bathroom-reset', title: 'The 20-minute bathroom reset', time: '5 min read', category: 'bathroom' },
  { id: 'garage-drop-zone', title: 'Build a garage drop zone that stays usable', time: '6 min read', category: 'garage' },
];

const homeReviews = allProducts.flatMap((product) =>
  product.reviews.filter((review) => Boolean(review.location)).map((review) => ({ product, review })),
).slice(0, 3);

export default function HomePage() {
  const heroScene = selectHeroScene(allProducts);
  const storyImage = allProducts.find((product) => product.categorySlug === 'storage')?.images[1] ?? heroScene.product.images[1];

  return (
    <div className="overflow-hidden">
      <section data-home-section="hero" aria-labelledby="home-title" className="relative min-h-[680px] bg-ink text-paper">
        <div className="mx-auto grid min-h-[680px] max-w-7xl items-stretch lg:grid-cols-[0.92fr_1.08fr]">
          <RevealOnScroll className="relative z-10 flex flex-col justify-center px-5 py-20 sm:px-8 lg:px-12">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.18em] text-paper/60">Storage that earns its space</p>
            <h1 id="home-title" className="max-w-3xl text-5xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-6xl lg:text-7xl">Make room for the way you live.</h1>
            <p className="mt-7 max-w-xl text-base leading-7 text-paper/70">120 storage tools checked for clear dimensions, usable photos, and a real place in one of six rooms.</p>
            <HeroActions />
            <a href="#trust" className="mt-14 flex w-fit items-center gap-2 text-xs text-paper/55 transition-colors hover:text-paper"><Mouse size={16} aria-hidden="true" /> Scroll to explore <ArrowDown size={14} aria-hidden="true" /></a>
          </RevealOnScroll>
          <RevealOnScroll delay={0.08} className="relative min-h-[420px] lg:min-h-full">
            <Image src={heroScene.image} alt={sceneAlt(heroScene)} fill priority sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/30 via-transparent to-transparent lg:bg-gradient-to-r lg:from-ink/20 lg:to-transparent" />
          </RevealOnScroll>
        </div>
      </section>

      <section data-home-section="trust" id="trust" aria-label="Trust Bar" className="border-b border-border bg-surface">
        <RevealOnScroll className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-border px-4 py-4 md:grid-cols-4 md:divide-y-0">
          {trustItems.map(({ icon: Icon, title, detail }) => <div key={title} className="p-4 sm:p-6"><Icon size={21} className="text-primary" aria-hidden="true" /><h2 className="mt-3 text-sm font-semibold">{title}</h2><p className="mt-1 text-xs leading-5 text-muted">{detail}</p></div>)}
        </RevealOnScroll>
      </section>

      <section data-home-section="categories" aria-labelledby="categories-title" className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <RevealOnScroll><p className="text-xs font-semibold uppercase tracking-[.16em] text-primary">Category Tiles</p><h2 id="categories-title" className="mt-3 max-w-2xl text-3xl font-semibold tracking-[-.04em] sm:text-4xl">Start with the room that asks the most of you.</h2></RevealOnScroll>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categoryTiles.map((category, index) => { const CategoryIcon = category.icon; return <RevealOnScroll key={category.slug} delay={index * 0.04}><Link data-category-tile={category.slug} href={`/shop?cat=${category.slug}`} className="group relative block aspect-[4/5] overflow-hidden rounded-xl bg-surface"><Image src={category.scene.image} alt={sceneAlt(category.scene)} fill sizes="(max-width: 640px) 100vw, 25vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" /><div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" /><div className="absolute inset-x-0 bottom-0 p-5 text-white"><span className="grid size-9 place-items-center rounded-full bg-white/15 backdrop-blur-sm"><CategoryIcon size={18} aria-hidden="true" /></span><h3 className="mt-4 text-xl font-semibold">{category.name}</h3><p className="mt-2 text-sm leading-5 text-white/75">{category.copy}</p></div></Link></RevealOnScroll>; })}
        </div>
      </section>

      <section data-home-section="featured" aria-labelledby="featured-title" className="section-elevated border-y border-border">
        <RevealOnScroll className="mx-auto max-w-7xl px-4 py-20 sm:px-6"><p className="text-xs font-semibold uppercase tracking-[.16em] text-primary">Featured Products</p><h2 id="featured-title" className="mt-3 text-3xl font-semibold tracking-[-.04em] sm:text-4xl">Four useful places to begin.</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-muted">Selected from all six rooms, with source records and two usable product images retained.</p><div className="mt-10"><FeaturedProducts /></div></RevealOnScroll>
      </section>

      <section data-home-section="guides" aria-labelledby="guides-title" className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <RevealOnScroll><p className="text-xs font-semibold uppercase tracking-[.16em] text-primary">Guides</p><h2 id="guides-title" className="mt-3 text-3xl font-semibold tracking-[-.04em] sm:text-4xl">Measure once. Make the next reset easier.</h2></RevealOnScroll>
        <div className="mt-10 grid gap-5 md:grid-cols-3">{guides.map((guide, index) => <RevealOnScroll key={guide.id} delay={index * .05}><Link data-guide-card={guide.id} href={`/guides#${guide.id}`} className="card-brand flex h-full min-h-60 flex-col p-6"><span className="text-xs font-semibold uppercase tracking-[.15em] text-primary">{guide.time}</span><h3 className="mt-12 text-2xl font-semibold tracking-[-.035em]">{guide.title}</h3><span className="mt-auto flex items-center gap-2 pt-8 text-sm font-semibold">Read the guide <ArrowRight size={16} aria-hidden="true" /></span></Link></RevealOnScroll>)}</div>
      </section>

      <section data-home-section="proof" aria-labelledby="proof-title" className="bg-accent text-white">
        <RevealOnScroll className="mx-auto max-w-7xl px-4 py-20 sm:px-6"><p className="text-xs font-semibold uppercase tracking-[.18em] text-white/65">Brand Proof</p><h2 id="proof-title" className="mt-3 max-w-2xl text-4xl font-semibold tracking-[-.045em]">The listing has to help you decide.</h2><div className="mt-12 grid gap-8 md:grid-cols-3">{[
          [Ruler, 'Dimensions before adjectives', 'We keep measurable specifications and reject vague descriptions that cannot establish fit.'],
          [Images, 'Two usable images minimum', 'Every product needs more than one clear view from the same source listing.'],
          [Link2, 'Source page retained', 'An internal audit record connects every product to the page used for review.'],
        ].map(([Icon, title, copy]) => { const ProofIcon = Icon as typeof Ruler; return <div key={String(title)} className="border-t border-white/25 pt-6"><ProofIcon size={23} aria-hidden="true" /><h3 className="mt-5 text-lg font-semibold">{String(title)}</h3><p className="mt-3 text-sm leading-6 text-white/70">{String(copy)}</p></div>; })}</div></RevealOnScroll>
      </section>

      <section data-home-section="story" aria-labelledby="story-title" className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:items-center">
        <RevealOnScroll className="relative aspect-[5/4] overflow-hidden rounded-xl bg-surface"><Image src={storyImage} alt="Storage products arranged in a practical home setting" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" /></RevealOnScroll>
        <RevealOnScroll delay={.08}><p className="text-xs font-semibold uppercase tracking-[.16em] text-primary">Brand Story</p><h2 id="story-title" className="mt-3 text-3xl font-semibold tracking-[-.04em] sm:text-4xl">We cut the list before asking you to browse it.</h2><div className="mt-6 space-y-4 text-base leading-7 text-muted"><p>The first pass held 223 listings from four Shopify stores. The rooms were uneven, and garage products often lacked enough useful image and specification detail.</p><p>We rebuilt the catalog across six rooms and three source types. Each room now holds 20 products with enough information to make a practical comparison.</p></div><Link href="/about" className={`${buttonVariants({ variant: 'outline' })} mt-8`}>Read our selection notes <ArrowRight size={16} aria-hidden="true" /></Link></RevealOnScroll>
      </section>

      <section data-home-section="reviews" aria-labelledby="reviews-title" className="border-t border-border bg-surface">
        <RevealOnScroll className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[.16em] text-primary">Reviews</p>
              <h2 id="reviews-title" className="mt-3 text-3xl font-semibold tracking-[-.04em] sm:text-4xl">Notes tied to real product pages.</h2>
            </div>
            <Link href="/review-policy" className="link-underline w-fit text-sm text-primary">How review sourcing works</Link>
          </div>
          {homeReviews.length === 3 ? (
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {homeReviews.map(({ product, review }) => (
                <article key={review.id} className="card-brand flex h-full flex-col p-6">
                  <div className="flex gap-1 text-warning" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: review.rating }, (_, index) => <Star key={index} size={15} fill="currentColor" aria-hidden="true" />)}
                  </div>
                  <p className="mt-6 pb-7 text-base leading-7">“{review.body}”</p>
                  <div data-review-footer className="mt-auto border-t border-border pt-4 md:h-[7.5rem]">
                    <p className="text-sm font-semibold">{review.author}</p>
                    <p className="mt-1 text-xs text-muted">{review.location} · {review.verified ? 'Verified on source marketplace' : 'Source review'}</p>
                    <Link href={`/product/${product.id}`} className="mt-3 block text-xs font-medium text-primary hover:text-primary-hover">{product.title}</Link>
                  </div>
                </article>
              ))}
            </div>
          ) : <p className="mt-8 max-w-2xl text-sm text-muted">No reviews currently meet the location and traceability standard for homepage display.</p>}
        </RevealOnScroll>
      </section>
    </div>
  );
}
