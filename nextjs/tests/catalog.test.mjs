import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const root = process.cwd();

async function readExport(file, exportName) {
  const source = await readFile(path.join(root, file), "utf8");
  const marker = `export const ${exportName}`;
  const markerIndex = source.indexOf(marker);
  assert.notEqual(markerIndex, -1, `${file} must export ${exportName}`);
  const assignmentIndex = source.indexOf("=", markerIndex);
  const start = source.indexOf("[", assignmentIndex);
  const end = source.indexOf("\n];", start) + 1;
  assert.ok(start > assignmentIndex && end > start, `${file} must contain an array literal`);
  return JSON.parse(source.slice(start, end + 1));
}

const categories = ["kitchen", "bathroom", "storage", "office", "closet", "garage"];
const expectedPerCategory = { aliexpress: 8, amazon: 6, shopify: 6 };
const expectedTotals = { aliexpress: 48, amazon: 36, shopify: 36 };

const shopifyProducts = await readExport("lib/data/products.ts", "products");
const externalProducts = await readExport("lib/data/external-products.ts", "externalProducts");
const manifest = await readExport("lib/data/product-source-manifest.ts", "productSourceManifest");
const catalog = [...shopifyProducts, ...externalProducts];

test("catalog contains exactly 120 products and 20 in every category", () => {
  assert.equal(catalog.length, 120);
  for (const category of categories) {
    assert.equal(catalog.filter((product) => product.categorySlug === category).length, 20, category);
  }
});

test("catalog source distribution is exact globally and by category", () => {
  for (const [sourceKind, total] of Object.entries(expectedTotals)) {
    assert.equal(manifest.filter((entry) => entry.sourceKind === sourceKind).length, total, sourceKind);
  }
  for (const category of categories) {
    const ids = new Set(catalog.filter((product) => product.categorySlug === category).map((product) => product.id));
    for (const [sourceKind, total] of Object.entries(expectedPerCategory)) {
      assert.equal(
        manifest.filter((entry) => ids.has(entry.productId) && entry.sourceKind === sourceKind).length,
        total,
        `${category}/${sourceKind}`,
      );
    }
  }
});

test("all product ids and slugs are unique", () => {
  assert.equal(new Set(catalog.map((product) => product.id)).size, catalog.length);
  assert.equal(new Set(catalog.map((product) => product.slug)).size, catalog.length);
});

test("every product satisfies the public catalog contract", () => {
  for (const product of catalog) {
    assert.ok(product.title.trim() && product.title !== "Standard", `${product.id}: title`);
    assert.ok(product.slug.trim(), `${product.id}: slug`);
    assert.ok(Number.isFinite(product.price) && product.price > 0, `${product.id}: price`);
    assert.ok(Array.isArray(product.images) && product.images.length >= 2, `${product.id}: images`);
    assert.ok(product.images.every((image) => /^https:\/\//.test(image)), `${product.id}: HTTPS images`);
    assert.ok(product.description.trim().length >= 120, `${product.id}: description`);
    assert.ok(product.longDescription.trim().length >= product.description.trim().length, `${product.id}: longDescription`);
    assert.ok(categories.includes(product.categorySlug), `${product.id}: category`);
    assert.ok(Array.isArray(product.tags), `${product.id}: tags`);
    assert.ok(Number.isFinite(product.rating) && product.rating >= 0 && product.rating <= 5, `${product.id}: rating`);
    assert.ok(Number.isInteger(product.reviewCount) && product.reviewCount >= 0, `${product.id}: reviewCount`);
    assert.ok(product.variants.some((variant) => variant.available), `${product.id}: available variant`);
    assert.ok(
      product.materials.length >= 1 || Object.keys(product.specs).length >= 2,
      `${product.id}: materials/specs`,
    );
    assert.ok(product.shippingInfo.trim(), `${product.id}: shippingInfo`);
    assert.ok(product.returnsInfo.trim(), `${product.id}: returnsInfo`);
    assert.ok(Array.isArray(product.reviews), `${product.id}: reviews`);
  }
});

test("manifest maps one-to-one to products and keeps source metadata private", () => {
  assert.equal(manifest.length, catalog.length);
  assert.equal(new Set(manifest.map((entry) => entry.productId)).size, manifest.length);
  assert.deepEqual(
    [...manifest.map((entry) => entry.productId)].sort(),
    [...catalog.map((product) => product.id)].sort(),
  );
  for (const product of catalog) {
    assert.equal("sourceUrl" in product, false, `${product.id}: sourceUrl leaked`);
    assert.equal("externalId" in product, false, `${product.id}: externalId leaked`);
  }
});

test("manifest domains match source kinds and contain auditable identifiers", () => {
  const domainRules = {
    aliexpress: /(^|\.)aliexpress\.com$/,
    amazon: /(^|\.)amazon\.com$/,
    shopify: /(^|\.)(youcopia|theyamazakihome|wallcontrol)\.com$/,
  };
  for (const entry of manifest) {
    assert.match(entry.sourceDomain, domainRules[entry.sourceKind], `${entry.productId}: domain`);
    const url = new URL(entry.sourceUrl);
    assert.match(url.hostname, domainRules[entry.sourceKind], `${entry.productId}: URL domain`);
    assert.ok(entry.externalId.trim(), `${entry.productId}: externalId`);
    assert.match(entry.capturedAt, /^\d{4}-\d{2}-\d{2}T/, `${entry.productId}: capturedAt`);
    if (entry.imageCheckedAt !== null) {
      assert.match(entry.imageCheckedAt, /^\d{4}-\d{2}-\d{2}T/, `${entry.productId}: imageCheckedAt`);
    }
    assert.ok(Array.isArray(entry.reviewSourceUrls), `${entry.productId}: reviewSourceUrls`);
  }
});

test("external product titles pass category relevance allowlists and exclusions", () => {
  const sourceByProduct = new Map(manifest.map((entry) => [entry.productId, entry.sourceKind]));
  const rules = {
    kitchen: { allow: /dish rack|kitchen.*organizer|under shelf|storage basket|cutlery tray|refrigerator storage|under sink|cabinet organizer|drawer organizer|cupboard storage/i, exclude: /bottle|tumbler|lunch box|razor|surgical/i },
    bathroom: { allow: /towel|bathroom|shower|toilet|razor|shampoo|medicine organizer/i },
    storage: { allow: /basket|storage bin|storage box|storage cube|container|hamper|laundry/i, exclude: /mask|toothbrush|oximeter|pill box|eyeglasses|coin display/i },
    office: { allow: /file|document|desk|desktop|cable|pen holder|paper clip|sticky note|magazine/i, exclude: /gel pen|dish drainer|jewelry storage|serving tray/i },
    closet: { allow: /shoe|closet|wardrobe|garment|clothes|hanger|under bed|drawer organizer/i, exclude: /shoe cover machine|shoe dryer|shoehorn|knife holder/i },
    garage: { allow: /tool|parts|components.*storage|screw.*box|garage|shelv|broom/i, exclude: /wristband|pencil|makeup/i },
  };
  for (const product of externalProducts) {
    assert.ok(["aliexpress", "amazon"].includes(sourceByProduct.get(product.id)), product.id);
    const rule = rules[product.categorySlug];
    assert.match(product.title, rule.allow, `${product.id}: relevance`);
    if (rule.exclude) assert.doesNotMatch(product.title, rule.exclude, `${product.id}: exclusion`);
  }
});

test("Shopify products pass the same category relevance gate", () => {
  const rules = {
    kitchen: { allow: /pantry|drawer|dish rack|spice|under.?sink|cabinet|kitchen.*organizer|food storage/i, exclude: /knife|cookware|fry|kettle/i },
    bathroom: { allow: /shower caddy|counter organizer|over.?toilet|vanity|bath towel (?:rack|hanger)|towel.*storage|bathroom.*(?:shelf|storage|organizer)/i, exclude: /curtain|knob|sconce|bedding/i },
    storage: { allow: /basket|bin|storage|container|crate/i, exclude: /mirror|light|sconce|side table/i },
    office: { allow: /desk organizer|cable|file|monitor stand|drawer tray|office.*storage|desktop organizer/i, exclude: /floor lamp|pendant|rug|necklace/i },
    closet: { allow: /hanger|shoe (?:rack|organizer)|under.?bed|garment rack|shelf divider|closet|hook/i, exclude: /sconce/i },
    garage: { allow: /pegboard|tool|wall hook|parts bin|utility shelf|garage|cabinet|storage rack/i, exclude: /stool|light|sconce/i },
  };
  for (const product of shopifyProducts) {
    const rule = rules[product.categorySlug];
    assert.match(product.title, rule.allow, `${product.id}: relevance`);
    assert.doesNotMatch(product.title, rule.exclude, `${product.id}: exclusion`);
  }
});

test("external descriptions are shopper-facing and grounded in verified specs", () => {
  const auditLanguage = /is preserved from|catalog snapshot|source listing|marketplace listing|this record/i;
  for (const product of externalProducts) {
    assert.doesNotMatch(product.description, auditLanguage, `${product.id}: description`);
    assert.doesNotMatch(product.longDescription, auditLanguage, `${product.id}: longDescription`);
    const usefulSpecValues = Object.entries(product.specs)
      .filter(([key, value]) => !/^(asin|marketplace)$/i.test(key) && String(value).trim().length > 1)
      .map(([, value]) => String(value));
    assert.ok(usefulSpecValues.length >= 2, `${product.id}: useful specs`);
    assert.ok(usefulSpecValues.some((value) => product.description.includes(value)), `${product.id}: description grounding`);
  }
});

test("public tags and variants do not expose marketplace implementation labels", () => {
  const marketplaceLabel = /aliexpress|amazon|shopify|source listing/i;
  for (const product of catalog) {
    assert.ok(product.tags.every((tag) => !marketplaceLabel.test(tag)), `${product.id}: tags`);
    assert.ok(product.variants.every((variant) => !marketplaceLabel.test(variant.title)), `${product.id}: variant title`);
  }
});

test("every available product has timestamped availability evidence", () => {
  for (const entry of manifest) {
    assert.match(entry.availabilityCheckedAt, /^\d{4}-\d{2}-\d{2}T/, `${entry.productId}: availabilityCheckedAt`);
    assert.ok(entry.availabilityEvidence.trim().length >= 20, `${entry.productId}: availabilityEvidence`);
  }
});

test("rating and review counts require traceable review sources", () => {
  const productById = new Map(catalog.map((product) => [product.id, product]));
  for (const entry of manifest) {
    const product = productById.get(entry.productId);
    if (entry.reviewSourceUrls.length === 0) {
      assert.equal(product.rating, 0, `${entry.productId}: rating`);
      assert.equal(product.reviewCount, 0, `${entry.productId}: reviewCount`);
      assert.deepEqual(product.reviews, [], `${entry.productId}: reviews`);
    }
  }
});

test("catalog contains exactly three traceable verified review summaries", () => {
  const expected = new Map([
    ["B0711RQMNF", {
      productId: "oh-2ed9e32e2c6b",
      url: "https://www.amazon.com/gp/customer-reviews/R184VF0Z7BOAPG",
      author: "Ashley Weigel",
      date: "2026-03-30",
    }],
    ["B00FXNABPI", {
      productId: "oh-8c6f3b600ec7",
      url: "https://www.amazon.com/gp/customer-reviews/RS4VK6F0OOCLF",
      author: "Emily Nicole",
      date: "2026-06-28",
    }],
    ["B07TVDFVV9", {
      productId: "oh-426694c8ad52",
      url: "https://www.amazon.com/gp/customer-reviews/R1XBR7QLSXUI1O",
      author: "Constance Miller",
      date: "2023-02-24",
    }],
  ]);
  const reviewedProducts = catalog.filter((product) => product.reviews.length > 0);
  assert.equal(reviewedProducts.length, 3);
  assert.equal(reviewedProducts.reduce((sum, product) => sum + product.reviews.length, 0), 3);
  assert.equal(new Set(reviewedProducts.map((product) => product.id)).size, 3);

  const productById = new Map(catalog.map((product) => [product.id, product]));
  for (const entry of manifest) {
    const expectedReview = expected.get(entry.externalId);
    const product = productById.get(entry.productId);
    if (!expectedReview) {
      assert.equal(product.rating, 0, `${entry.productId}: rating`);
      assert.equal(product.reviewCount, 0, `${entry.productId}: reviewCount`);
      assert.deepEqual(product.reviews, [], `${entry.productId}: reviews`);
      assert.deepEqual(entry.reviewSourceUrls, [], `${entry.productId}: reviewSourceUrls`);
      continue;
    }
    assert.equal(entry.productId, expectedReview.productId);
    assert.deepEqual(entry.reviewSourceUrls, [expectedReview.url]);
    assert.equal(product.rating, 5);
    assert.equal(product.reviewCount, 1);
    assert.equal(product.reviews.length, 1);
    const review = product.reviews[0];
    assert.match(review.id, /^rv-[a-f0-9]{12}$/);
    assert.equal(review.author, expectedReview.author);
    assert.equal(review.rating, 5);
    assert.equal(review.date, expectedReview.date);
    assert.equal(review.location, "United States");
    assert.equal(review.verified, true);
    assert.ok(review.title.trim() && review.body.trim());
    const publicReview = JSON.stringify(review).toLowerCase();
    assert.equal(publicReview.includes(entry.externalId.toLowerCase()), false);
    assert.doesNotMatch(publicReview, /amazon|customer-reviews|r184vf0z7boapg|rs4vk6f0ooclf|r1xbr7qlsxui1o/i);
  }
});

test("public products never expose source kinds or external identifiers", () => {
  const productById = new Map(catalog.map((product) => [product.id, product]));
  const sourceLabel = /amazon|aliexpress|shopify/i;
  for (const entry of manifest) {
    const product = productById.get(entry.productId);
    assert.ok(product, `${entry.productId}: product mapping`);
    const { images, ...auditedPublicFields } = product;
    const serialized = JSON.stringify(auditedPublicFields);
    assert.doesNotMatch(serialized, sourceLabel, `${entry.productId}: source kind leaked`);
    assert.equal(
      serialized.toLowerCase().includes(entry.externalId.toLowerCase()),
      false,
      `${entry.productId}: external identifier leaked`,
    );
    assert.ok(images.every((image) => !/^https:\/\/(?:images\.)?wsrv\.nl\//i.test(image)), `${entry.productId}: third-party image proxy`);
    assert.match(product.id, /^oh-[a-f0-9]{12}$/i, `${entry.productId}: opaque public id`);
    assert.ok(!/^[a-f0-9]{10,}$/i.test(product.slug), `${entry.productId}: semantic slug`);
  }
});

test("opaque public ids are a stable sha256 projection", async () => {
  const { opaqueProductId } = await import("../scripts/catalog/generate-catalog.mjs");
  const expected = `oh-${createHash("sha256").update("amazon:B012345678").digest("hex").slice(0, 12)}`;
  assert.equal(opaqueProductId("amazon", "B012345678"), expected);
  assert.equal(opaqueProductId("amazon", "B012345678"), expected);
  assert.notEqual(opaqueProductId("aliexpress", "B012345678"), expected);
});

test("partial Ali cache only requests its remaining category quota", async () => {
  const { remainingCategoryQuota } = await import("../scripts/catalog/generate-catalog.mjs");
  assert.equal(remainingCategoryQuota(0, 8, "aliexpress/kitchen"), 8);
  assert.equal(remainingCategoryQuota(3, 8, "aliexpress/kitchen"), 5);
  assert.equal(remainingCategoryQuota(8, 8, "aliexpress/kitchen"), 0);
  assert.throws(() => remainingCategoryQuota(9, 8, "aliexpress/kitchen"), /exceeds quota/i);
});

test("snapshot validation rejects broken source/category quotas before output", async () => {
  const { validateSnapshot } = await import("../scripts/catalog/generate-catalog.mjs");
  assert.doesNotThrow(() => validateSnapshot({ products: catalog, manifest }));
  const removed = externalProducts.find((product) => manifest.find((entry) => entry.productId === product.id)?.sourceKind === "aliexpress" && product.categorySlug === "kitchen");
  assert.ok(removed);
  assert.throws(
    () => validateSnapshot({
      products: catalog.filter((product) => product.id !== removed.id),
      manifest: manifest.filter((entry) => entry.productId !== removed.id),
    }),
    /aliexpress\/kitchen|120 products/i,
  );
});

test("generated Shopify data module exports only its data array", async () => {
  const source = await readFile(path.join(root, "lib/data/products.ts"), "utf8");
  assert.doesNotMatch(source, /export function\s+(?:getFeaturedProducts|getProductsByCategory)/);
});

test("catalog HTTP fetch retries only transient failures and never sleeps after the last attempt", async () => {
  const { fetchText } = await import("../scripts/catalog/generate-catalog.mjs");
  let calls = 0;
  let sleeps = 0;
  await assert.rejects(
    fetchText("https://example.com/not-found", {
      attempts: 3,
      fetchImpl: async () => {
        calls += 1;
        return new Response("missing", { status: 404 });
      },
      sleepImpl: async () => { sleeps += 1; },
    }),
    /404/,
  );
  assert.equal(calls, 1);
  assert.equal(sleeps, 0);

  calls = 0;
  sleeps = 0;
  await assert.rejects(
    fetchText("https://example.com/redirect", {
      attempts: 3,
      fetchImpl: async () => {
        calls += 1;
        return new Response("redirect", { status: 302, headers: { location: "https://example.com/elsewhere" } });
      },
      sleepImpl: async () => { sleeps += 1; },
    }),
    /302/,
  );
  assert.equal(calls, 1);
  assert.equal(sleeps, 0);

  calls = 0;
  sleeps = 0;
  const text = await fetchText("https://example.com/rate-limited", {
    attempts: 2,
    fetchImpl: async () => {
      calls += 1;
      return calls === 1 ? new Response("later", { status: 429 }) : new Response("ok", { status: 200 });
    },
    sleepImpl: async () => { sleeps += 1; },
  });
  assert.equal(text, "ok");
  assert.equal(calls, 2);
  assert.equal(sleeps, 1);

  calls = 0;
  sleeps = 0;
  await assert.rejects(fetchText("https://example.com/network", {
    attempts: 2,
    fetchImpl: async () => { calls += 1; throw new Error("network down"); },
    sleepImpl: async () => { sleeps += 1; },
  }), /network down/);
  assert.equal(calls, 2);
  assert.equal(sleeps, 1);
});

test("image verifier falls back from HEAD to a ranged GET", async () => {
  const { checkImage } = await import("../scripts/catalog/verify-images.mjs");
  const calls = [];
  const fakeFetch = async (_url, options) => {
    calls.push(options);
    if (options.method === "HEAD") return new Response(null, { status: 405 });
    return new Response(new Uint8Array([0xff, 0xd8, 0xff]), { status: 206, headers: { "content-type": "image/jpeg" } });
  };
  const result = await checkImage("https://example.com/image.jpg", fakeFetch);
  assert.equal(result.ok, true);
  assert.equal(result.method, "GET");
  assert.equal(calls.length, 2);
  assert.equal(calls[1].headers.Range, "bytes=0-2047");
});

test("image verifier retries a transient ranged GET failure", async () => {
  const { checkImage } = await import("../scripts/catalog/verify-images.mjs");
  let calls = 0;
  const fakeFetch = async (_url, options) => {
    calls += 1;
    if (options.method === "HEAD") return new Response(null, { status: 405 });
    if (calls === 2) throw new Error("transient network failure");
    return new Response(new Uint8Array([0xff, 0xd8, 0xff]), { status: 206, headers: { "content-type": "image/jpeg" } });
  };
  const result = await checkImage("https://example.com/image.jpg", fakeFetch);
  assert.equal(result.ok, true);
  assert.equal(result.method, "GET");
  assert.equal(calls, 3);
});

test("image verifier cancels the ranged GET body after checking headers", async () => {
  const { checkImage } = await import("../scripts/catalog/verify-images.mjs");
  let cancelled = false;
  const fakeFetch = async (_url, options) => {
    if (options.method === "HEAD") return new Response(null, { status: 405 });
    return {
      ok: true,
      status: 206,
      headers: new Headers({ "content-type": "image/jpeg" }),
      body: { cancel: async () => { cancelled = true; } },
    };
  };
  const result = await checkImage("https://example.com/image.jpg", fakeFetch);
  assert.equal(result.ok, true);
  assert.equal(cancelled, true);
});
