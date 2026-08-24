import type { Product } from "@/lib/api/types";
import { externalProducts } from "./external-products";
import { products as shopifyProducts } from "./products";

export { externalProducts, shopifyProducts };
export { productSourceManifest } from "./product-source-manifest";

export const allProducts: Product[] = [...shopifyProducts, ...externalProducts];

export function getFeaturedProducts(): Product[] {
  return allProducts
    .filter((product) => product.featuredRank !== undefined)
    .sort((a, b) => (a.featuredRank ?? Number.MAX_SAFE_INTEGER) - (b.featuredRank ?? Number.MAX_SAFE_INTEGER))
    .slice(0, 4);
}

export function getProductsByCategory(categorySlug: string): Product[] {
  return allProducts.filter((product) => product.categorySlug === categorySlug);
}
