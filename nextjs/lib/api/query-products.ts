import { siteConfig } from "@/config/site";
import type { Product } from "@/lib/api/types";

export const canonicalSorts = ["featured", "price-low", "price-high", "rating"] as const;
export type ProductSort = (typeof canonicalSorts)[number];

const sortAliases = {
  new: "featured",
  "price-asc": "price-low",
  "price-desc": "price-high",
} as const satisfies Record<string, ProductSort>;

export interface ProductQuery {
  id: string | null;
  category: string | null;
  sort: ProductSort;
  q: string | null;
  limit: number | null;
}

export interface CategoryFilterMetadata {
  slug: string;
  name: string;
  count: number;
}

export interface ProductFilters {
  active: Pick<ProductQuery, "category" | "sort" | "q" | "limit">;
  categories: CategoryFilterMetadata[];
  sorts: Array<{ value: ProductSort; label: string }>;
}

export class ProductQueryError extends Error {
  readonly status = 400;
  readonly code = "INVALID_QUERY";

  constructor(
    message: string,
    readonly details: { parameter: string; value: string | null; allowed?: readonly string[] },
  ) {
    super(message);
    this.name = "ProductQueryError";
  }
}

function invalid(
  parameter: string,
  value: string | null,
  allowed?: readonly string[],
): never {
  throw new ProductQueryError(`Invalid ${parameter} parameter.`, { parameter, value, allowed });
}

export function parseProductQuery(searchParams: URLSearchParams): ProductQuery {
  const categoryValue = searchParams.get("category");
  const category = searchParams.has("category") ? categoryValue : null;
  const categorySlugs = siteConfig.categories.map((item) => item.slug);
  if (category !== null && !categorySlugs.includes(category as (typeof categorySlugs)[number])) {
    invalid("category", category, categorySlugs);
  }

  const sortValue = searchParams.has("sort") ? searchParams.get("sort") : "featured";
  if (sortValue === null || sortValue === "") invalid("sort", sortValue, canonicalSorts);
  const normalizedSort = sortAliases[sortValue as keyof typeof sortAliases] ?? sortValue;
  if (!canonicalSorts.includes(normalizedSort as ProductSort)) {
    invalid("sort", sortValue, canonicalSorts);
  }

  let limit: number | null = null;
  if (searchParams.has("limit")) {
    const limitValue = searchParams.get("limit");
    if (!limitValue || !/^\d+$/.test(limitValue)) invalid("limit", limitValue, ["1..120"]);
    limit = Number(limitValue);
    if (!Number.isSafeInteger(limit) || limit < 1 || limit > 120) {
      invalid("limit", limitValue, ["1..120"]);
    }
  }

  const rawQuery = searchParams.get("q");
  const q = rawQuery?.trim() || null;

  return {
    id: searchParams.get("id"),
    category,
    sort: normalizedSort as ProductSort,
    q,
    limit,
  };
}

function searchableText(product: Product): string {
  return [product.title, product.description, product.category, ...product.tags].join(" ").toLocaleLowerCase();
}

export function filterAndSortProducts(products: readonly Product[], query: ProductQuery): Product[] {
  const needle = query.q?.toLocaleLowerCase() ?? null;
  const filtered = products.filter((product) => {
    if (query.category && product.categorySlug !== query.category) return false;
    return needle ? searchableText(product).includes(needle) : true;
  });

  return filtered
    .map((product, index) => ({ product, index }))
    .sort((left, right) => {
      let comparison = 0;
      if (query.sort === "featured") {
        comparison =
          (left.product.featuredRank ?? Number.MAX_SAFE_INTEGER) -
          (right.product.featuredRank ?? Number.MAX_SAFE_INTEGER);
      } else if (query.sort === "price-low") {
        comparison = left.product.price - right.product.price;
      } else if (query.sort === "price-high") {
        comparison = right.product.price - left.product.price;
      } else if (query.sort === "rating") {
        comparison = right.product.rating - left.product.rating;
      }
      return comparison || left.index - right.index;
    })
    .map(({ product }) => product);
}

export function categoryMetadata(products: readonly Product[]): CategoryFilterMetadata[] {
  return siteConfig.categories.map((category) => ({
    slug: category.slug,
    name: category.name,
    count: products.filter((product) => product.categorySlug === category.slug).length,
  }));
}

export function productFilters(products: readonly Product[], query: ProductQuery): ProductFilters {
  return {
    active: {
      category: query.category,
      sort: query.sort,
      q: query.q,
      limit: query.limit,
    },
    categories: categoryMetadata(products),
    sorts: [
      { value: "featured", label: "Featured" },
      { value: "price-low", label: "Price: low to high" },
      { value: "price-high", label: "Price: high to low" },
      { value: "rating", label: "Top rated" },
    ],
  };
}
