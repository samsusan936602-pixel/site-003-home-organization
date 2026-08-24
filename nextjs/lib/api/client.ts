import type { Product } from "./types";
import type { ProductFilters, ProductSort } from "./query-products";

const API_BASE = "/api";

export interface RequestOptions {
  signal?: AbortSignal;
}

export type LegacyProductSort = "new" | "price-asc" | "price-desc";

export interface GetProductsParams {
  q?: string;
  sort?: ProductSort | LegacyProductSort;
  category?: string;
  limit?: number;
}

export interface ProductsResponse {
  products: Product[];
  count: number;
  total: number;
  filters: ProductFilters;
}

export interface CategoryResponseItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  count: number;
}

interface ErrorPayload {
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function responseBody(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

async function fetchJSON<T>(path: string, options?: RequestOptions): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, { signal: options?.signal });
  const body = await responseBody(response);
  if (!response.ok) {
    const payload = body as ErrorPayload | null;
    throw new ApiError(
      response.status,
      payload?.error?.code ?? "HTTP_ERROR",
      payload?.error?.message ?? `Request failed with status ${response.status}.`,
      payload?.error?.details,
    );
  }
  return body as T;
}

function productsPath(params?: GetProductsParams): string {
  const query = new URLSearchParams();
  if (params?.q !== undefined) query.set("q", params.q);
  if (params?.category !== undefined) query.set("category", params.category);
  if (params?.sort !== undefined) query.set("sort", params.sort);
  if (params?.limit !== undefined) query.set("limit", String(params.limit));
  const suffix = query.toString();
  return `/products${suffix ? `?${suffix}` : ""}`;
}

export const api = {
  getProducts: (params?: GetProductsParams, options?: RequestOptions) =>
    fetchJSON<ProductsResponse>(productsPath(params), options),

  getProduct: (id: string, options?: RequestOptions) => {
    const query = new URLSearchParams({ id });
    return fetchJSON<{ product: Product }>(`/products?${query}`, options).then((response) => response.product);
  },

  getCategories: (options?: RequestOptions) =>
    fetchJSON<{ categories: CategoryResponseItem[] }>("/categories", options).then(
      (response) => response.categories,
    ),
};
