import assert from "node:assert/strict";
import test from "node:test";

import { GET as getCategories } from "../app/api/categories/route";
import { GET as getProducts } from "../app/api/products/route";
import { ApiError, api } from "../lib/api/client";
import { allProducts } from "../lib/data/index";

const request = (query = "") =>
  new Request(`http://localhost:3003/api/products${query ? `?${query}` : ""}`);

async function productsResponse(query = "") {
  const response = await getProducts(request(query));
  return { response, body: await response.json() };
}

test("products list returns complete metadata and normalizes default filters", async () => {
  const { response, body } = await productsResponse();

  assert.equal(response.status, 200);
  assert.equal(body.total, 120);
  assert.equal(body.count, 120);
  assert.equal(body.products.length, 120);
  assert.deepEqual(body.filters.active, {
    category: null,
    sort: "featured",
    q: null,
    limit: null,
  });
  assert.equal(body.filters.categories.length, 6);
  assert.deepEqual(
    body.filters.sorts.map((sort: { value: string }) => sort.value),
    ["featured", "price-low", "price-high", "rating"],
  );
});

test("category filter returns exactly the requested category", async () => {
  const { body } = await productsResponse("category=closet");

  assert.equal(body.count, 20);
  assert.equal(body.products.length, 20);
  assert.ok(body.products.every((product: { categorySlug: string }) => product.categorySlug === "closet"));
  assert.equal(body.filters.active.category, "closet");
});

test("search trims and matches title, description, tags, and category case-insensitively", async () => {
  const fields = ["title", "description", "tags", "category"] as const;

  for (const field of fields) {
    const product = allProducts.find((candidate) => {
      const value = candidate[field];
      return Array.isArray(value) ? value.some(Boolean) : Boolean(value);
    });
    assert.ok(product, `fixture missing ${field}`);
    const value = product[field];
    const term = (Array.isArray(value) ? value[0] : value).trim().split(/\s+/)[0];
    const { body } = await productsResponse(`q=${encodeURIComponent(`  ${term.toUpperCase()}  `)}`);
    assert.ok(body.products.some((candidate: { id: string }) => candidate.id === product.id), field);
    assert.equal(body.filters.active.q, term.toUpperCase());
  }
});

test("category, search, sort, and limit compose while count remains pre-limit", async () => {
  const kitchen = allProducts.filter((product) => product.categorySlug === "kitchen");
  const tag = kitchen.find((product) => product.tags.length)?.tags[0];
  assert.ok(tag);
  const expected = kitchen.filter((product) =>
    [product.title, product.description, product.category, ...product.tags]
      .join(" ")
      .toLowerCase()
      .includes(tag.toLowerCase()),
  );

  const { body } = await productsResponse(
    `category=kitchen&q=${encodeURIComponent(tag)}&sort=price-low&limit=2`,
  );

  assert.equal(body.count, expected.length);
  assert.equal(body.products.length, Math.min(2, expected.length));
  assert.ok(body.products.every((product: { categorySlug: string }) => product.categorySlug === "kitchen"));
  for (let index = 1; index < body.products.length; index += 1) {
    assert.ok(body.products[index - 1].price <= body.products[index].price);
  }
});

test("canonical sort modes order results stably", async () => {
  const cases = [
    ["price-low", (a: any, b: any) => a.price <= b.price],
    ["price-high", (a: any, b: any) => a.price >= b.price],
    ["rating", (a: any, b: any) => a.rating >= b.rating],
  ] as const;

  for (const [sort, ordered] of cases) {
    const { body } = await productsResponse(`sort=${sort}`);
    for (let index = 1; index < body.products.length; index += 1) {
      assert.ok(ordered(body.products[index - 1], body.products[index]), `${sort} at ${index}`);
    }
  }

  const featured = (await productsResponse("sort=featured")).body.products;
  const ranks = featured.map((product: { featuredRank?: number }) => product.featuredRank ?? Number.MAX_SAFE_INTEGER);
  for (let index = 1; index < ranks.length; index += 1) assert.ok(ranks[index - 1] <= ranks[index]);
});

test("legacy sort values normalize to canonical modes", async () => {
  const aliases = {
    new: "featured",
    "price-asc": "price-low",
    "price-desc": "price-high",
  } as const;

  for (const [legacy, canonical] of Object.entries(aliases)) {
    const legacyResult = await productsResponse(`sort=${legacy}`);
    const canonicalResult = await productsResponse(`sort=${canonical}`);
    assert.equal(legacyResult.body.filters.active.sort, canonical);
    assert.deepEqual(
      legacyResult.body.products.map((product: { id: string }) => product.id),
      canonicalResult.body.products.map((product: { id: string }) => product.id),
    );
  }
});

test("invalid category, sort, and limit values return structured 400 responses", async () => {
  for (const query of [
    "category=unknown",
    "category=",
    "sort=popular",
    "sort=",
    "limit=",
    "limit=0",
    "limit=1.5",
    "limit=121",
    "limit=nope",
  ]) {
    const { response, body } = await productsResponse(query);
    assert.equal(response.status, 400, query);
    assert.equal(body.error.code, "INVALID_QUERY", query);
    assert.ok(body.error.message, query);
  }
});

test("limit accepts its inclusive boundaries", async () => {
  assert.equal((await productsResponse("limit=1")).body.products.length, 1);
  assert.equal((await productsResponse("limit=120")).body.products.length, 120);
});

test("single-product lookup returns the product and unknown ids return 404", async () => {
  const target = allProducts[17];
  const found = await productsResponse(`id=${encodeURIComponent(target.id)}`);
  assert.equal(found.response.status, 200);
  assert.equal(found.body.product.id, target.id);

  const missing = await productsResponse("id=does-not-exist");
  assert.equal(missing.response.status, 404);
  assert.equal(missing.body.error.code, "PRODUCT_NOT_FOUND");
});

test("categories route returns configured categories with catalog-derived counts", async () => {
  const response = await getCategories();
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.categories.length, 6);
  assert.deepEqual(body.categories.map((category: { slug: string }) => category.slug), [
    "kitchen",
    "bathroom",
    "storage",
    "office",
    "closet",
    "garage",
  ]);
  for (const category of body.categories) {
    assert.equal(category.id, category.slug);
    assert.equal(category.count, 20);
    assert.ok(category.name);
    assert.ok(category.description);
  }
});

test("client getProducts returns metadata, URL-encodes filters, and forwards AbortSignal", async () => {
  const originalFetch = globalThis.fetch;
  const controller = new AbortController();
  let capturedInput: string | URL | Request | undefined;
  let capturedInit: RequestInit | undefined;
  globalThis.fetch = async (input, init) => {
    capturedInput = input;
    capturedInit = init;
    return Response.json({
      products: allProducts.slice(0, 2),
      count: 7,
      total: 120,
      filters: { active: {}, categories: [], sorts: [] },
    });
  };

  try {
    const result = await api.getProducts(
      { q: "drawer & bin", category: "storage", sort: "price-high", limit: 2 },
      { signal: controller.signal },
    );
    const url = new URL(String(capturedInput), "http://localhost:3003");

    assert.equal(url.pathname, "/api/products");
    assert.equal(url.searchParams.get("q"), "drawer & bin");
    assert.equal(url.searchParams.get("category"), "storage");
    assert.equal(url.searchParams.get("sort"), "price-high");
    assert.equal(url.searchParams.get("limit"), "2");
    assert.equal(capturedInit?.signal, controller.signal);
    assert.equal(result.count, 7);
    assert.equal(result.total, 120);
    assert.equal(result.products.length, 2);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("client exposes getProduct and getCategories with encoded requests", async () => {
  const originalFetch = globalThis.fetch;
  const paths: string[] = [];
  globalThis.fetch = async (input) => {
    const path = String(input);
    paths.push(path);
    if (path.includes("/products")) return Response.json({ product: allProducts[0] });
    return Response.json({ categories: [{ id: "kitchen", slug: "kitchen", name: "Kitchen", description: "", count: 20 }] });
  };

  try {
    const product = await api.getProduct("id with/slash");
    const categories = await api.getCategories();

    assert.equal(product.id, allProducts[0].id);
    assert.equal(categories[0].count, 20);
    assert.equal(new URL(paths[0], "http://localhost:3003").searchParams.get("id"), "id with/slash");
    assert.equal(paths[1], "/api/categories");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("client converts structured non-2xx responses into ApiError", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () =>
    Response.json(
      {
        error: {
          code: "INVALID_QUERY",
          message: "Invalid limit parameter.",
          details: { parameter: "limit", value: "0" },
        },
      },
      { status: 400 },
    );

  try {
    await assert.rejects(
      () => api.getProducts({ limit: 0 }),
      (error: unknown) => {
        assert.ok(error instanceof ApiError);
        assert.equal(error.status, 400);
        assert.equal(error.code, "INVALID_QUERY");
        assert.deepEqual(error.details, { parameter: "limit", value: "0" });
        return true;
      },
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
