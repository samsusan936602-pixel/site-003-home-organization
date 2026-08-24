import type { Product } from './api/types';

export type HomeCategorySlug = 'kitchen' | 'bathroom' | 'closet' | 'garage';

export interface ProductScene {
  product: Product;
  image: string;
  imageIndex: number;
  score: number;
}

const categoryOrder: HomeCategorySlug[] = ['kitchen', 'bathroom', 'closet', 'garage'];
// Opaque Shopify CDN filenames cannot be classified from words alone. These two
// URLs were visually audited against their retained source galleries on 2026-07-22.
const visuallyAuditedSceneTokens = ['s0yuji1qbz9ehyervv8s', 'gdnkccgsgoquldjacx2e'];

function isVisuallyAuditedScene(url: string): boolean {
  return visuallyAuditedSceneTokens.some((token) => url.includes(token));
}

export function imageSceneScore(url: string, index: number): number {
  const name = decodeURIComponent(url.split('?')[0]).toLowerCase().replaceAll('-', '_');
  let score = index === 0 ? -30 : 12 + Math.min(index, 10);

  if (/lifestyle|life_style/.test(name)) score += 260;
  if (/in_use|inuse|being_used|beingused/.test(name)) score += 230;
  if (/styled|room_scene|roomscene|installed|installation/.test(name)) score += 150;
  if (/environment/.test(name)) score += 90;
  if (/kitchen|pantry|bathroom|closet|entryway|garage|workshop|laundry/.test(name)) score += 28;
  if (/wall|hanging|shelf|cabinet|drawer/.test(name)) score += 12;
  if (isVisuallyAuditedScene(url)) score += 360;

  if (/silo|cutout|white_background/.test(name)) score -= 240;
  if (/dimension|measurement/.test(name)) score -= 190;
  if (/feature|benefit|infographic|diagram/.test(name)) score -= 110;
  if (/color_choice|color_choices|made_in_usa|source_/.test(name)) score -= 65;
  if (/\.(gif)(?:$|\?)/.test(url.toLowerCase())) score -= 90;
  return score;
}

function bestScene(products: readonly Product[]): ProductScene {
  const candidates = products.flatMap((product) => product.images.map((image, imageIndex) => ({
    product,
    image,
    imageIndex,
    score: imageSceneScore(image, imageIndex) + (product.featuredRank ? Math.max(0, 5 - product.featuredRank) * 30 : 0),
  })));
  candidates.sort((left, right) => right.score - left.score
    || (left.product.featuredRank ?? 999) - (right.product.featuredRank ?? 999)
    || left.product.id.localeCompare(right.product.id)
    || left.image.localeCompare(right.image));
  if (!candidates[0]) throw new Error('A product scene cannot be selected from an empty catalog.');
  return candidates[0];
}

export function selectHeroScene(products: readonly Product[]): ProductScene {
  return bestScene(products);
}

export function selectCategoryScenes(products: readonly Product[]): Array<ProductScene & { slug: HomeCategorySlug }> {
  return categoryOrder.map((slug) => ({ slug, ...bestScene(products.filter((product) => product.categorySlug === slug)) }));
}

export function sceneAlt(scene: ProductScene): string {
  const contextual = isVisuallyAuditedScene(scene.image) || /lifestyle|life.?style|in.?use|being.?used|environment|installed|room.?scene/i.test(scene.image);
  return contextual ? `${scene.product.title} shown in the source listing's product-use photograph` : `${scene.product.title}, alternate source photograph`;
}
