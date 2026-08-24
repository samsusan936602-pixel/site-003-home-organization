export interface ProductVariant { id: string; title: string; price: number; available: boolean; }
export interface Review { id: string; author: string; rating: number; date: string; title: string; body: string; verified: boolean; location?: string; }
export interface Product {
  id: string;
  title: string;
  slug: string;
  description: string;
  longDescription: string;
  price: number;
  images: string[];
  category: string;
  categorySlug: string;
  tags: string[];
  rating: number;
  reviewCount: number;
  variants: ProductVariant[];
  materials: string[];
  specs: Record<string, string>;
  shippingInfo: string;
  returnsInfo: string;
  reviews: Review[];
  compareAtPrice?: number;
  badge?: string;
  featuredRank?: number;
}

export type ProductSourceKind = "aliexpress" | "amazon" | "shopify";

/** Internal audit metadata. Never merge these fields into API product payloads. */
export interface ProductSourceManifestEntry {
  productId: string;
  sourceKind: ProductSourceKind;
  sourceDomain: string;
  sourceUrl: string;
  externalId: string;
  capturedAt: string;
  imageCheckedAt: string | null;
  availabilityCheckedAt: string;
  availabilityEvidence: string;
  reviewSourceUrls: string[];
  indexedBy?: string;
  selectionScore?: number;
}
