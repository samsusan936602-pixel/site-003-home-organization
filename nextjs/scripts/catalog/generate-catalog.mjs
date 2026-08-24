import { readFile, rename, rm, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const capturedAt = new Date().toISOString();
const categoryNames = {
  kitchen: "Kitchen & Pantry",
  bathroom: "Bathroom Storage",
  storage: "Baskets & Bins",
  office: "Office & Desk",
  closet: "Closet & Entryway",
  garage: "Garage & Utility",
};
const categories = Object.keys(categoryNames);

const shopifySources = {
  youcopia: { domain: "youcopia.com", url: "https://www.youcopia.com/products.json?limit=250&page=1" },
  yamazaki: { domain: "theyamazakihome.com", url: "https://theyamazakihome.com/collections/all/products.json?limit=250&page=1" },
  wallcontrol: { domain: "wallcontrol.com", url: "https://www.wallcontrol.com/products.json?limit=250&page=1" },
};

const shopifySelection = {
  kitchen: [
    ["youcopia", "magictrack-spice-turntable"],
    ["youcopia", "drawerfit-sliding-drawer-sorter"],
    ["youcopia", "spicestack-adjustable-spice-rack-organizer"],
    ["youcopia", "upspace-cabinet-organizer-hero"],
    ["youcopia", "shelfbin-stacking-pantry-bins-2-pack"],
    ["youcopia", "sinksuite-under-sink-turntable"],
  ],
  bathroom: [
    ["yamazaki", "tower-toilet-organizer"],
    ["yamazaki", "rin-toilet-organizer"],
    ["yamazaki", "tower-shower-caddy-four-tier"],
    ["yamazaki", "tower-pull-out-bathroom-storage-cabinet"],
    ["yamazaki", "tower-slim-rolling-bathroom-organizer"],
    ["yamazaki", "tosca-bath-towel-rack"],
  ],
  storage: [
    ["yamazaki", "tower-folding-storage-bin"],
    ["yamazaki", "tosca-storage-basket"],
    ["yamazaki", "tosca-storage-basket-small"],
    ["yamazaki", "favori-storage-caddy"],
    ["yamazaki", "tower-rolling-storage-cart-enclosed"],
    ["yamazaki", "tower-rolling-wire-basket"],
  ],
  office: [
    ["yamazaki", "web-cable-management-box"],
    ["yamazaki", "tower-desk-organizer"],
    ["yamazaki", "rin-desk-organizer-small"],
    ["yamazaki", "tower-monitor-stand-stand-with-drawer"],
    ["yamazaki", "tosca-desk-organizer"],
    ["yamazaki", "tosca-desk-organizer-small"],
  ],
  closet: [
    ["yamazaki", "chain-handbag-hanger"],
    ["yamazaki", "tower-over-the-door-backpack-hanger"],
    ["yamazaki", "tower-rolling-five-tier-shoe-rack"],
    ["yamazaki", "tower-shoe-organizer-with-wooden-top"],
    ["yamazaki", "frame-shoe-rack"],
    ["yamazaki", "frame-stackable-shoe-rack"],
  ],
  garage: [
    ["wallcontrol", "11in-slimline-utility-shelf"],
    ["wallcontrol", "4in-short-stout-sturdy-heavy-load-pegboard-wall-hook-pair-10-sas-0104"],
    ["wallcontrol", "pegboard-plastic-tip-out-bin-10-qtb-410"],
    ["wallcontrol", "12-drawer-pegboard-bin-cabinet-10-10-112b"],
    ["wallcontrol", "garage-storage-lawn-garden-tool-organization-wall-organizer-rack-pegboard-with-accessories"],
    ["wallcontrol", "basic-metal-pegboard-utility-tool-storage-kit-metallic-pegboard-black-hooks"],
  ],
};

const aliSources = {
  kitchen: [
    { category: "100004866-storage-holders-racks", match: /pantry organizer|drawer divider|dish rack|spice rack|under.?sink|cabinet organizer|kitchen storage|cupboard storage/i, exclude: /razor|office desk|printer rack|bathroom shelf|towel hook|key holder|letter box|mail/i },
    { category: "100006575-kitchen-cabinet-storage", match: /cabinet|storage basket|drawer/i, exclude: /plastic bag|cookie|package/i },
    { category: "100004868-storage-trays", match: /cutlery tray|kitchen organizer|dish.*storage|refrigerator storage|dish drying/i, exclude: /surgical|dental|laboratory|instrument/i },
    { category: "1541-home-storage-organization", match: /dish rack|pantry organizer|drawer divider|kitchen.*basket/i },
  ],
  bathroom: [{ category: "200216256-bathroom-storage-organization", match: /bath|shower|towel|toilet|razor/i }],
  storage: [
    { category: "154104-storage-baskets", match: /storage basket|basket organizer|laundry basket|woven basket|foldable.*basket|wire basket|canvas storage bin/i, exclude: /fruit|bread|filter|colander|garbage/i, limit: 4 },
    { category: "200218565-laundry-baskets", match: /laundry basket|hamper|clothes basket/i, limit: 2 },
    { category: "100004864-storage-boxes-bins", match: /storage bin|storage box|stackable|lidded|open container|drawer.*container/i, exclude: /mask|toothbrush|oximeter|pill|medicine|jewelry|cable|headphone|watch|hard drive|pen holder|eyeglass|coin|slab/i, limit: 6 },
  ],
  office: [
    { category: "21110604-file-tray", match: /file tray|desk organizer|desktop storage|office newspaper folder/i, limit: 2 },
    { category: "200215647-home-office-storage", match: /cable management|cable holder|desk organizer|desktop organizer|office organizer/i, exclude: /dinosaur|kitchen/i, limit: 3 },
    { category: "211110-file-folder", match: /accordion file organizer|expanding file|document bag|file folder|document case/i, exclude: /hard drive/i, limit: 2 },
    { category: "211114-pen-holders", match: /desk.*organizer|office organizer|desktop storage/i, limit: 2 },
  ],
  closet: [
    { category: "100003814-shoe-racks-organizers", match: /shoe rack|shoe organizer|shoe storage|shoe cabinet|shoes storage/i, exclude: /machine|dryer|sticker|shoehorn|cushion/i, limit: 3 },
    { category: "100004865-storage-drawers", match: /wardrobe drawer divider|closet organizer|wardrobe rack|wardrobe.*divider|drawer.*closet/i, limit: 3 },
    { category: "154101-storage-bags", match: /garment.*storage|clothes.*storage|wardrobe.*organizer/i, exclude: /jewelry|ziplock/i, limit: 3 },
  ],
  garage: [
    { category: "100006929-tool-cabinets", match: /tool trolley|parts drawer|tool cabinet|tool organizer/i, exclude: /jewelry|cosmetic/i, limit: 3 },
    { category: "100006927-tool-boxes", match: /parts box|components storage|screw.*box|tool box|toolbox/i, exclude: /pencil|makeup|jewelry|raspberry|watch|wristband/i, limit: 3 },
    { category: "100006925-tool-organizers", match: /tool organizer|tool rack|parts drawer|wall.*tool|tool bag/i, exclude: /pencil|makeup|pen case|baby anti kick/i, limit: 4 },
  ],
};

const amazonSources = {
  kitchen: [
    { path: "Best-Sellers-Home-Kitchen-Kitchen-Racks-Holders/zgbs/home-garden/23691552011", match: /pantry organizer|drawer organizer|drawer divider|dish rack|spice rack|under.?sink organizer|cabinet organizer|cabinet shelf/i, exclude: /mat|liner/i },
    { path: "Best-Sellers-Home-Kitchen-Kitchen-Storage-Accessories/zgbs/home-garden/3744031", match: /pantry organizer|drawer organizer|drawer divider|dish rack|spice rack|under.?sink organizer|cabinet organizer|storage bin/i },
  ],
  bathroom: [{ path: "Best-Sellers-Home-Kitchen-Bathroom-Storage-Organization/zgbs/home-garden/2422451011", match: /shower caddy|counter organizer|over.?toilet|vanity.*organizer|towel.*storage|toilet paper holder|bathroom shelf|medicine organizer/i }],
  storage: [{ path: "Best-Sellers-Home-Kitchen-Storage-Baskets-Bins-Containers/zgbs/home-garden/2422430011", match: /basket|bin|stackable|lidded|container|storage cube/i }],
  office: [
    { path: "Best-Sellers-Home-Kitchen-Letter-File-Organizers/zgbs/home-garden/11601923011", match: /file organizer|document organizer|letter organizer|file holder|magazine organizer/i, limit: 3 },
    { path: "Best-Sellers-Home-Kitchen-Desk-Supplies-Organizers-Dispensers/zgbs/home-garden/11601922011", match: /paper clip.*organizer|paperclip.*organizer/i, limit: 1 },
    { path: "Best-Sellers-Home-Kitchen-Desk-Supplies-Organizers-Dispensers/zgbs/home-garden/11601922011", match: /desk organizer|organizer for desk|sticky note.*organizer/i, exclude: /paper clip|paperclip/i, limit: 2 },
  ],
  closet: [
    { path: "Best-Sellers-Home-Kitchen-Under-Bed-Storage/zgbs/home-garden/3743931", match: /under.?bed.*(?:storage|organizer|container|bin)/i, limit: 2 },
    { path: "Best-Sellers-Home-Kitchen-Garment-Racks/zgbs/home-garden/16353491", match: /garment rack|clothes rack|clothing rack/i, limit: 2 },
    { path: "Best-Sellers-Home-Kitchen-Shoe-Organizers/zgbs/home-garden/695481011", match: /shoe rack|shoe organizer/i, limit: 1 },
    { path: "Best-Sellers-Home-Kitchen-Closet-Clothes-Hangers/zgbs/home-garden/3744481", match: /slim.*hanger|space.?saving.*hanger/i, limit: 1 },
  ],
  garage: [{ path: "Best-Sellers-Home-Kitchen-Garage-Storage-Organization-Products/zgbs/home-garden/165112011", match: /pegboard|tool organizer|wall.*hook|parts bin|utility shelf|garage shelv|storage shelv/i }],
};

const verifiedReviewRecords = {
  B0711RQMNF: {
    sourceUrl: "https://www.amazon.com/gp/customer-reviews/R184VF0Z7BOAPG",
    author: "Ashley Weigel",
    rating: 5,
    date: "2026-03-30",
    location: "United States",
    verified: true,
    title: "Sturdy cubes that hold their shape",
    body: "Ashley found the six cubes quick to unfold, steady once the base inserts were in place, and better built than expected at the price.",
  },
  B00FXNABPI: {
    sourceUrl: "https://www.amazon.com/gp/customer-reviews/RS4VK6F0OOCLF",
    author: "Emily Nicole",
    rating: 5,
    date: "2026-06-28",
    location: "United States",
    verified: true,
    title: "Slim hangers, noticeably more room",
    body: "Emily said the slim velvet profile stopped garments from slipping and created noticeably more usable closet space, while the hooks still felt durable.",
  },
  B07TVDFVV9: {
    sourceUrl: "https://www.amazon.com/gp/customer-reviews/R1XBR7QLSXUI1O",
    author: "Constance Miller",
    rating: 5,
    date: "2023-02-24",
    location: "United States",
    verified: true,
    title: "Adjustable dividers made sorting easier",
    body: "Constance highlighted the sturdy, easy-clean bamboo and said the adjustable dividers made utensils simpler to sort and reach.",
  },
};

const headers = {
  "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36",
  "accept-language": "en-US,en;q=0.9",
  cookie: "lc-main=en_US; i18n-prefs=USD",
};

function decodeHtml(value = "") {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, number) => String.fromCodePoint(Number(number)))
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function slugify(value) {
  return decodeHtml(value)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 72);
}

export function opaqueProductId(sourceKind, externalId) {
  return `oh-${createHash("sha256").update(`${sourceKind}:${externalId}`).digest("hex").slice(0, 12)}`;
}

export function remainingCategoryQuota(currentCount, targetCount, label) {
  if (!Number.isInteger(currentCount) || currentCount < 0) throw new Error(`${label} has an invalid cached count`);
  if (currentCount > targetCount) throw new Error(`${label} cached count ${currentCount} exceeds quota ${targetCount}; refresh that category`);
  return targetCount - currentCount;
}

function validateProductContracts(products, manifest) {
  if (products.length !== manifest.length) throw new Error(`Manifest/product count mismatch: ${manifest.length}/${products.length}`);
  const productIds = products.map((product) => product.id);
  const manifestIds = manifest.map((entry) => entry.productId);
  if (new Set(productIds).size !== productIds.length) throw new Error("Duplicate product ID in snapshot");
  if (new Set(products.map((product) => product.slug)).size !== products.length) throw new Error("Duplicate product slug in snapshot");
  if (new Set(manifestIds).size !== manifestIds.length) throw new Error("Duplicate manifest productId in snapshot");
  if (productIds.slice().sort().join("\n") !== manifestIds.slice().sort().join("\n")) throw new Error("Manifest does not map one-to-one to products");
  for (const product of products) {
    if (!product.id || !product.title?.trim() || !product.slug?.trim() || !product.description?.trim() || !product.longDescription?.trim()) throw new Error(`${product.id || "unknown"}: required product field missing`);
    if (!Number.isFinite(product.price) || product.price <= 0) throw new Error(`${product.id}: invalid price`);
    if (!Array.isArray(product.images) || product.images.length < 2) throw new Error(`${product.id}: fewer than two images`);
    if (!Object.hasOwn(categoryNames, product.categorySlug)) throw new Error(`${product.id}: invalid category`);
    if (product.category !== categoryNames[product.categorySlug]) throw new Error(`${product.id}: category label mismatch`);
    if (!Array.isArray(product.tags) || !Array.isArray(product.materials) || !Array.isArray(product.reviews)) throw new Error(`${product.id}: required array field missing`);
    if (!product.specs || typeof product.specs !== "object" || Array.isArray(product.specs)) throw new Error(`${product.id}: invalid specs`);
    if (!product.shippingInfo?.trim() || !product.returnsInfo?.trim()) throw new Error(`${product.id}: fulfillment policy missing`);
    if (!Number.isFinite(product.rating) || !Number.isInteger(product.reviewCount)) throw new Error(`${product.id}: invalid review summary`);
    if (!Array.isArray(product.variants) || !product.variants.some((variant) => variant.available && Number.isFinite(variant.price) && variant.price > 0)) throw new Error(`${product.id}: no available positive-price variant`);
    if (product.variants.some((variant) => !variant.id?.trim() || !variant.title?.trim() || !Number.isFinite(variant.price) || typeof variant.available !== "boolean")) throw new Error(`${product.id}: invalid variant contract`);
  }
  for (const entry of manifest) {
    if (!entry.productId || !["aliexpress", "amazon", "shopify"].includes(entry.sourceKind) || !entry.sourceDomain || !entry.sourceUrl || !entry.externalId) throw new Error(`${entry.productId || "unknown"}: required manifest field missing`);
  }
}

function validateSourceSnapshot({ products, manifest }, sourceKind, perCategory) {
  validateProductContracts(products, manifest);
  const expectedTotal = categories.length * perCategory;
  if (products.length !== expectedTotal) throw new Error(`${sourceKind} expected ${expectedTotal} products, received ${products.length}`);
  if (manifest.some((entry) => entry.sourceKind !== sourceKind)) throw new Error(`${sourceKind} cache contains another source kind`);
  const productById = new Map(products.map((product) => [product.id, product]));
  for (const category of categories) {
    const count = manifest.filter((entry) => productById.get(entry.productId)?.categorySlug === category).length;
    if (count !== perCategory) throw new Error(`${sourceKind}/${category} expected ${perCategory}, received ${count}`);
  }
}

function validatePartialSourceSnapshot({ products, manifest }, sourceKind, perCategory) {
  validateProductContracts(products, manifest);
  if (manifest.some((entry) => entry.sourceKind !== sourceKind)) throw new Error(`${sourceKind} cache contains another source kind`);
  for (const category of categories) {
    remainingCategoryQuota(products.filter((product) => product.categorySlug === category).length, perCategory, `${sourceKind}/${category}`);
  }
}

export function validateSnapshot({ products, manifest }) {
  validateProductContracts(products, manifest);
  if (products.length !== 120) throw new Error(`Snapshot expected 120 products, received ${products.length}`);
  const productById = new Map(products.map((product) => [product.id, product]));
  const quotas = { aliexpress: 8, amazon: 6, shopify: 6 };
  for (const [sourceKind, perCategory] of Object.entries(quotas)) {
    for (const category of categories) {
      const count = manifest.filter((entry) => entry.sourceKind === sourceKind && productById.get(entry.productId)?.categorySlug === category).length;
      if (count !== perCategory) throw new Error(`${sourceKind}/${category} expected ${perCategory}, received ${count}`);
    }
  }
  return true;
}

async function atomicWriteFile(targetPath, contents) {
  const tempPath = path.join(path.dirname(targetPath), `.${path.basename(targetPath)}.${process.pid}.${Date.now()}.tmp`);
  try {
    await writeFile(tempPath, contents, "utf8");
    await rename(tempPath, targetPath);
  } catch (error) {
    await rm(tempPath, { force: true });
    throw error;
  }
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function sanitizePublicString(value, externalId) {
  return String(value)
    .replace(/Amazon Basics/gi, "Basics")
    .replace(/Amazon(?:\.com)?/gi, "retailer")
    .replace(/AliExpress/gi, "retailer")
    .replace(/Shopify/gi, "retailer")
    .replace(new RegExp(escapeRegExp(String(externalId)), "gi"), "reference")
    .replace(/\s+/g, " ")
    .trim();
}

function restoreSourceImageUrl(url) {
  if (!/^https:\/\/wsrv\.nl\//i.test(url)) return url;
  const restored = new URL(url).searchParams.get("url");
  if (!restored || !/^https:\/\//i.test(restored)) throw new Error(`Unable to restore source image URL: ${url}`);
  return restored;
}

function sanitizeSpecs(specs, externalId) {
  return Object.fromEntries(Object.entries(specs)
    .filter(([key, value]) => !/(?:^|\b)(?:asin|product\s*id|external\s*id|marketplace)(?:\b|$)/i.test(key)
      && !String(value).toLowerCase().includes(String(externalId).toLowerCase()))
    .map(([key, value]) => [sanitizePublicString(key, externalId), sanitizePublicString(value, externalId)]));
}

function finalizePublicEntry(product, manifest) {
  const publicId = opaqueProductId(manifest.sourceKind, manifest.externalId);
  const title = sanitizePublicString(product.title, manifest.externalId);
  const clean = (value) => sanitizePublicString(value, manifest.externalId);
  const publicProduct = {
    ...product,
    id: publicId,
    title,
    slug: `${slugify(title)}-${publicId.slice(-6)}`,
    description: clean(product.description),
    longDescription: clean(product.longDescription),
    images: product.images.map(restoreSourceImageUrl),
    tags: product.tags.map(clean),
    variants: product.variants.map((variant, index) => ({
      ...variant,
      id: `${publicId}-v${index + 1}`,
      title: clean(variant.title),
    })),
    materials: product.materials.map(clean),
    specs: sanitizeSpecs(product.specs, manifest.externalId),
    shippingInfo: clean(product.shippingInfo),
    returnsInfo: clean(product.returnsInfo),
    reviews: product.reviews.map((review) => Object.fromEntries(Object.entries(review).map(([key, value]) => [key, typeof value === "string" ? clean(value) : value]))),
  };
  return {
    product: publicProduct,
    manifest: { ...manifest, productId: publicId },
  };
}

function finalizePublicCatalog(cached) {
  const manifestById = new Map(cached.manifest.map((entry) => [entry.productId, entry]));
  const finalized = cached.products.map((product) => {
    const manifest = manifestById.get(product.id);
    if (!manifest) throw new Error(`Missing manifest for ${product.id}`);
    return finalizePublicEntry(product, manifest);
  });
  return {
    products: finalized.map((entry) => entry.product),
    manifest: finalized.map((entry) => entry.manifest),
  };
}

export async function fetchText(url, optionsOrAttempts = {}) {
  const options = typeof optionsOrAttempts === "number" ? { attempts: optionsOrAttempts } : optionsOrAttempts;
  const attempts = options.attempts ?? 4;
  const fetchImpl = options.fetchImpl ?? fetch;
  const sleepImpl = options.sleepImpl ?? ((delay) => new Promise((resolve) => setTimeout(resolve, delay)));
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetchImpl(url, { headers, redirect: "follow", signal: AbortSignal.timeout(15_000) });
      if (!response.ok) {
        const error = new Error(`${response.status} ${response.statusText}`.trim());
        if (![408, 429].includes(response.status) && response.status < 500) {
          error.nonRetryable = true;
          throw error;
        }
        lastError = error;
      } else {
        return await response.text();
      }
    } catch (error) {
      if (error.nonRetryable) throw error;
      lastError = error;
    }
    if (attempt < attempts) await sleepImpl(attempt * 500);
  }
  throw new Error(`Unable to fetch ${url}: ${lastError?.message}`);
}

async function mapLimit(values, limit, mapper) {
  const results = new Array(values.length);
  let cursor = 0;
  async function worker() {
    while (cursor < values.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await mapper(values[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, values.length) }, worker));
  return results;
}

function parseArrayExport(source, exportName) {
  const marker = source.indexOf(`export const ${exportName}`);
  const start = source.indexOf("[", source.indexOf("=", marker));
  const end = source.indexOf("\n];", start) + 1;
  return JSON.parse(source.slice(start, end + 1));
}

async function loadShopifyListings() {
  const listings = [];
  for (const [sourceKey, source] of Object.entries(shopifySources)) {
    const data = JSON.parse(await fetchText(source.url));
    listings.push(...data.products.map((product) => ({
      ...product,
      sourceKey,
      sourceDomain: source.domain,
    })));
  }
  return listings;
}

function deriveMaterials(...values) {
  const text = values.filter(Boolean).join(" ");
  return ["Steel", "Wood", "Plastic", "Bamboo", "Silicone", "Fabric"].filter((material) => new RegExp(`\\b${material}\\b`, "i").test(text));
}

async function buildShopifyProducts() {
  const cachePath = path.join(root, "scripts/catalog/shopify-selected.json");
  let cached = null;
  try {
    cached = JSON.parse(await readFile(cachePath, "utf8"));
  } catch {
    // Fetch and rebuild the curated Shopify snapshot below.
  }
  if (cached) {
    if (cached.curationVersion === 4 && cached.products.length === 36 && cached.manifest.length === 36) {
      validateSourceSnapshot(cached, "shopify", 6);
      return cached;
    }
    if ([2, 3].includes(cached.curationVersion) && cached.products.length === 36 && cached.manifest.length === 36) {
      const finalized = { curationVersion: 4, ...finalizePublicCatalog(cached) };
      validateSourceSnapshot(finalized, "shopify", 6);
      await atomicWriteFile(cachePath, `${JSON.stringify(finalized, null, 2)}\n`);
      return finalized;
    }
  }
  const listings = await loadShopifyListings();
  const products = [];
  const manifest = [];
  for (const [categorySlug, selections] of Object.entries(shopifySelection)) {
    for (const [sourceKey, handle] of selections) {
      const listing = listings.find((item) => item.sourceKey === sourceKey && item.handle === handle);
      if (!listing) throw new Error(`Unable to resolve Shopify source listing for ${sourceKey}/${handle}`);
      const description = decodeHtml(listing.body_html);
      const images = listing.images.map((image) => image.src).filter((image) => /^https:\/\//.test(image));
      const availableVariants = listing.variants.filter((variant) => variant.available && Number(variant.price) > 0);
      if (images.length < 2 || description.length < 120 || availableVariants.length === 0) {
        throw new Error(`Shopify quality gate failed: ${sourceKey}/${handle}`);
      }
      const sourceDomain = listing.sourceDomain;
      const price = Math.min(...availableVariants.map((variant) => Number(variant.price)));
      const comparePrices = availableVariants.map((variant) => Number(variant.compare_at_price)).filter((value) => value > price);
      const id = `shopify-${sourceKey}-${handle}`;
      const productType = decodeHtml(listing.product_type || "Home organization");
      const normalized = {
        id,
        title: decodeHtml(listing.title),
        slug: id,
        description,
        longDescription: description,
        price,
        images,
        category: categoryNames[categorySlug],
        categorySlug,
        tags: [categoryNames[categorySlug], "Organization"],
        rating: 0,
        reviewCount: 0,
        variants: listing.variants.map((variant) => ({
          id: String(variant.id),
          title: decodeHtml(variant.title),
          price: Number(variant.price),
          available: Boolean(variant.available && Number(variant.price) > 0),
        })),
        materials: deriveMaterials(listing.title, description, productType),
        reviews: [],
        specs: {
          Brand: decodeHtml(listing.vendor || sourceDomain),
          "Product type": productType,
          "Product ID": String(listing.id),
        },
        shippingInfo: "Shipping options, costs, and delivery estimates are confirmed by the retailer for the selected variant and destination at checkout.",
        returnsInfo: "Return eligibility and deadlines follow the retailer policy displayed for this product at the time of purchase.",
        ...(comparePrices.length > 0 ? { compareAtPrice: Math.min(...comparePrices) } : {}),
        featuredRank: products.length < 4 ? products.length + 1 : undefined,
      };
      products.push(normalized);
      manifest.push({
        productId: normalized.id,
        sourceKind: "shopify",
        sourceDomain,
        sourceUrl: `https://${sourceDomain}/products/${listing.handle}`,
        externalId: String(listing.id),
        capturedAt,
        imageCheckedAt: null,
        availabilityCheckedAt: capturedAt,
        availabilityEvidence: `Shopify products JSON exposed ${availableVariants.length} currently available variant(s); available variant IDs: ${availableVariants.map((variant) => variant.id).join(", ")}.`,
        reviewSourceUrls: [],
      });
    }
  }
  const result = { curationVersion: 4, ...finalizePublicCatalog({ products, manifest }) };
  validateSourceSnapshot(result, "shopify", 6);
  await atomicWriteFile(cachePath, `${JSON.stringify(result, null, 2)}\n`);
  return result;
}

function parseAliCards(html) {
  return html.split(/<div data-ga-card=/).slice(1).flatMap((block) => {
    const href = block.match(/<a href="(\/item\/(\d+)-[^"]+)"/);
    const image = block.match(/<img alt="([^"]+)"[^>]*data-src="([^"]+)"/);
    const priceText = block.match(/class="p1fot061">\s*([\d.]+)/);
    if (!href || !image || !priceText) return [];
    const proxy = decodeHtml(image[2]);
    const encoded = new URL(proxy, "https://aliradar.com").searchParams.get("url");
    return [{
      path: href[1],
      externalId: href[2],
      title: decodeHtml(image[1]),
      image: encoded ? decodeURIComponent(encoded) : proxy,
      price: Number(priceText[1]),
    }];
  });
}

function normalizeAliImage(url) {
  return decodeHtml(url)
    .replace(/_\d+x\d+\.jpg_Q\d+\.jpg_\.webp$/i, "")
    .replace(/_\d+x\d+\.jpg_Q\d+\.jpg$/i, "")
    .replace(/_\d+x\d+\.jpg$/i, "");
}

function parseAliProperties(html) {
  const properties = {};
  const regex = /<li><span class="[^"]+">([^<]+)(?:<!-- -->)?:\s*<\/span><span>([^<]+)<\/span><\/li>/g;
  for (const match of html.matchAll(regex)) {
    const key = decodeHtml(match[1]).replace(/:\s*$/, "");
    const value = decodeHtml(match[2]);
    if (key && value && Object.keys(properties).length < 8) properties[key] = value;
  }
  return properties;
}

function usefulSpecs(specs) {
  return Object.entries(specs)
    .filter(([key, value]) => !/^(asin|marketplace)$/i.test(key) && String(value).trim().length > 1)
    .slice(0, 3);
}

function buildShopperDescription(product) {
  const details = usefulSpecs(product.specs);
  if (details.length < 2) throw new Error(`${product.id} has fewer than two useful shopper specifications`);
  const specificationText = details.map(([key, value]) => `${key} is listed as ${value}`).join("; ");
  return `${product.title} is selected for ${categoryNames[product.categorySlug]} storage and organization. ${specificationText}. Compare these details with the dimensions, surfaces, and items in your space before choosing an option.`;
}

function normalizeExternalEntry(product, manifest, sourceKind) {
  const description = buildShopperDescription(product);
  const offerLabel = "Current listed offer";
  const verifiedReview = sourceKind === "amazon" ? verifiedReviewRecords[manifest.externalId] : undefined;
  const reviews = verifiedReview ? [{
    id: `rv-${createHash("sha256").update(verifiedReview.sourceUrl).digest("hex").slice(0, 12)}`,
    author: verifiedReview.author,
    rating: verifiedReview.rating,
    date: verifiedReview.date,
    title: verifiedReview.title,
    body: verifiedReview.body,
    verified: verifiedReview.verified,
    location: verifiedReview.location,
  }] : [];
  const normalized = {
    product: {
      ...product,
      description,
      longDescription: `${description} Available options, delivery timing, and the final checkout price can vary by destination and seller, so confirm the current offer before purchase.`,
      tags: [categoryNames[product.categorySlug], "Organization"],
      rating: verifiedReview?.rating ?? 0,
      reviewCount: reviews.length,
      reviews,
      variants: product.variants.map((variant) => ({
        ...variant,
        title: offerLabel,
        available: Boolean(variant.available && Number(variant.price) > 0),
      })),
    },
    manifest: {
      ...manifest,
      availabilityCheckedAt: manifest.availabilityCheckedAt ?? manifest.capturedAt,
      availabilityEvidence: manifest.availabilityEvidence ?? (sourceKind === "aliexpress"
        ? `The public product index returned an active positive-price offer with product specifications and purchase-linked imagery for item ${manifest.externalId}.`
        : `The Amazon product detail response returned a positive USD offer price and currently served high-resolution product imagery for ASIN ${manifest.externalId}.`),
      reviewSourceUrls: verifiedReview ? [verifiedReview.sourceUrl] : [],
    },
  };
  return finalizePublicEntry(normalized.product, normalized.manifest);
}

function normalizeExternalCatalog(cached, sourceKind) {
  const manifestById = new Map(cached.manifest.map((entry) => [entry.productId, entry]));
  const normalized = cached.products.map((product) => {
    const manifest = manifestById.get(product.id);
    if (!manifest) throw new Error(`Missing ${sourceKind} manifest for ${product.id}`);
    return normalizeExternalEntry(product, manifest, sourceKind);
  });
  return {
    products: normalized.map((entry) => entry.product),
    manifest: normalized.map((entry) => entry.manifest),
  };
}

async function hydrateAliCard(card, categorySlug) {
  const indexUrl = `https://en.aliradar.com${card.path}`;
  const html = await fetchText(indexUrl, 2);
  const imageMatches = [...html.matchAll(/https:\/\/aliradar\.com\/api\/image\?url=([^"'< ]+)/g)];
  const images = [...new Set(imageMatches.map((match) => normalizeAliImage(decodeURIComponent(match[1]))))]
    .filter((url) => /^https:\/\/ae\d+\.alicdn\.com\/kf\//.test(url))
    .slice(0, 5);
  if (images.length < 2) throw new Error(`AliExpress product ${card.externalId} has fewer than two indexed images`);
  const specs = parseAliProperties(html);
  if (Object.keys(specs).length < 2) throw new Error(`AliExpress product ${card.externalId} has fewer than two verified specifications`);
  const id = `aliexpress-${card.externalId}`;
  return normalizeExternalEntry({
    id,
    title: card.title,
    slug: `${slugify(card.title)}-${card.externalId.slice(-6)}`,
    description: "",
    longDescription: "",
    price: card.price,
    images,
    category: categoryNames[categorySlug],
    categorySlug,
    tags: [],
    rating: 0,
    reviewCount: 0,
    variants: [{ id: `${id}-standard`, title: "Current listed offer", price: card.price, available: true }],
    materials: specs.Material ? [specs.Material] : [],
    specs,
    shippingInfo: "Shipping availability and delivery estimates vary by destination and selected option and are confirmed at checkout.",
    returnsInfo: "Return eligibility and deadlines follow the seller and checkout policy displayed at the time of purchase.",
    reviews: [],
  }, {
    productId: id,
    sourceKind: "aliexpress",
    sourceDomain: "www.aliexpress.com",
    sourceUrl: `https://www.aliexpress.com/item/${card.externalId}.html`,
    externalId: card.externalId,
    capturedAt,
    imageCheckedAt: null,
    availabilityCheckedAt: capturedAt,
    availabilityEvidence: `The public product index returned an active positive-price offer with product specifications and purchase-linked imagery for item ${card.externalId}.`,
    reviewSourceUrls: [],
    indexedBy: indexUrl,
  }, "aliexpress");
}

async function buildAliProducts() {
  const cachePath = path.join(root, "scripts/catalog/aliexpress-selected.json");
  let cached = { products: [], manifest: [] };
  const refreshCategories = new Set((process.env.CATALOG_REFRESH_ALI ?? "").split(",").filter(Boolean));
  try {
    cached = JSON.parse(await readFile(cachePath, "utf8"));
  } catch {
    // Begin a resumable verified snapshot below.
  }
  if (cached.products.length > 0) cached = normalizeExternalCatalog(cached, "aliexpress");
  if (cached.products.length === 48 && refreshCategories.size === 0) {
    validateSourceSnapshot(cached, "aliexpress", 8);
    await atomicWriteFile(cachePath, `${JSON.stringify(cached, null, 2)}\n`);
    return cached;
  }
  const products = cached.products.filter((product) => !refreshCategories.has(product.categorySlug));
  const keptIds = new Set(products.map((product) => product.id));
  const manifest = cached.manifest.filter((entry) => keptIds.has(entry.productId));
  validatePartialSourceSnapshot({ products, manifest }, "aliexpress", 8);
  const used = new Set(manifest.map((entry) => entry.externalId));
  const sourceDeadline = Date.now() + 180_000;
  for (const [categorySlug, sources] of Object.entries(aliSources)) {
    const currentCount = products.filter((product) => product.categorySlug === categorySlug).length;
    const stillNeeded = remainingCategoryQuota(currentCount, 8, `aliexpress/${categorySlug}`);
    if (stillNeeded === 0) continue;
    if (Date.now() > sourceDeadline) throw new Error("AliExpress source generation exceeded the 180 second run budget; resume from cache");
    const candidates = [];
    for (const source of sources) {
      const html = await fetchText(`https://en.aliradar.com/category/${source.category}`);
      candidates.push(...parseAliCards(html)
        .filter((card) => source.match.test(card.title) && !source.exclude?.test(card.title))
        .slice(0, source.limit ?? Number.POSITIVE_INFINITY));
    }
    const unique = candidates.filter((card) => !used.has(card.externalId)).slice(0, 16);
    const hydratedCandidates = await mapLimit(unique, 3, async (card) => {
      try {
        return await hydrateAliCard(card, categorySlug);
      } catch (error) {
        console.warn(`Skipping AliExpress ${card.externalId}: ${error.message}`);
        return null;
      }
    });
    for (const hydrated of hydratedCandidates.filter(Boolean).slice(0, stillNeeded)) {
        products.push(hydrated.product);
        manifest.push(hydrated.manifest);
        used.add(hydrated.manifest.externalId);
    }
    validateProductContracts(products, manifest);
    await atomicWriteFile(cachePath, `${JSON.stringify({ products, manifest }, null, 2)}\n`);
    const count = products.filter((product) => product.categorySlug === categorySlug).length;
    if (count !== 8) throw new Error(`Only ${count}/8 qualifying AliExpress products for ${categorySlug}`);
  }
  const result = { products, manifest };
  validateSourceSnapshot(result, "aliexpress", 8);
  await atomicWriteFile(cachePath, `${JSON.stringify(result, null, 2)}\n`);
  return result;
}

function parseAmazonCards(html) {
  return html.split(/<div id="gridItemRoot"/).slice(1).flatMap((block) => {
    const asin = block.match(/data-asin="([A-Z0-9]{10})"/)?.[1];
    const title = block.match(/<img alt="([^"]+)"/)?.[1]
      ?? block.match(/p13n-sc-css-line-clamp[^>]*>(.*?)<\/div>/)?.[1];
    const price = block.match(/p13n-sc-price">\$([\d,.]+)/)?.[1];
    if (!asin || !title) return [];
    return [{ asin, title: decodeHtml(title), price: price ? Number(price.replace(/,/g, "")) : null }];
  });
}

function parseAmazonSpecs(html, asin) {
  const specs = { ASIN: asin };
  const patterns = [
    /<th[^>]*class="[^"]*prodDetSectionEntry[^"]*"[^>]*>([\s\S]*?)<\/th>\s*<td[^>]*>([\s\S]*?)<\/td>/g,
    /<tr[^>]*class="a-spacing-small[^>]*>[\s\S]*?<td[^>]*class="a-span3"[^>]*>[\s\S]*?<span[^>]*>([\s\S]*?)<\/span>[\s\S]*?<td[^>]*class="a-span9"[^>]*>[\s\S]*?<span[^>]*>([\s\S]*?)<\/span>/g,
  ];
  for (const pattern of patterns) {
    for (const match of html.matchAll(pattern)) {
      const key = decodeHtml(match[1]);
      const value = decodeHtml(match[2]);
      if (key && value && Object.keys(specs).length < 9) specs[key] = value;
    }
  }
  if (Object.keys(specs).length < 2) specs.Marketplace = "Amazon.com";
  return specs;
}

async function hydrateAmazonCard(card, categorySlug) {
  const sourceUrl = `https://www.amazon.com/dp/${card.asin}`;
  const html = await fetchText(`${sourceUrl}?language=en_US&currency=USD`, 2);
  const price = card.price
    ?? Number(html.match(/"priceAmount":([\d.]+)/)?.[1]
      ?? html.match(/"displayPrice":"\$([\d,.]+)"/)?.[1]?.replace(/,/g, "")
      ?? html.match(/class="a-offscreen">\$([\d,.]+)<\/span>/)?.[1]?.replace(/,/g, ""));
  if (!Number.isFinite(price) || price <= 0) throw new Error(`Amazon product ${card.asin} has no verifiable USD price`);
  const images = [...new Set([...html.matchAll(/"hiRes":"([^"]+)"/g)].map((match) => match[1]))].slice(0, 5);
  if (images.length < 2) throw new Error(`Amazon product ${card.asin} has fewer than two hi-res images`);
  const specs = parseAmazonSpecs(html, card.asin);
  const materialKey = Object.keys(specs).find((key) => /material/i.test(key));
  const id = `amazon-${card.asin.toLowerCase()}`;
  return normalizeExternalEntry({
    id,
    title: card.title,
    slug: `${slugify(card.title)}-${card.asin.toLowerCase()}`,
    description: "",
    longDescription: "",
    price,
    images,
    category: categoryNames[categorySlug],
    categorySlug,
    tags: [],
    rating: 0,
    reviewCount: 0,
    variants: [{ id: `${id}-standard`, title: "Current listed offer", price, available: true }],
    materials: materialKey ? [specs[materialKey]] : [],
    specs,
    shippingInfo: "Shipping options and delivery estimates vary by seller, destination, and selected option and are confirmed at checkout.",
    returnsInfo: "Return eligibility and deadlines follow the seller and checkout policy displayed at the time of purchase.",
    reviews: [],
  }, {
    productId: id,
    sourceKind: "amazon",
    sourceDomain: "www.amazon.com",
    sourceUrl,
    externalId: card.asin,
    capturedAt,
    imageCheckedAt: null,
    availabilityCheckedAt: capturedAt,
    availabilityEvidence: `The Amazon product detail response returned a positive USD offer price and currently served high-resolution product imagery for ASIN ${card.asin}.`,
    reviewSourceUrls: [],
  }, "amazon");
}

async function buildAmazonProducts() {
  const cachePath = path.join(root, "scripts/catalog/amazon-selected.json");
  let cached = { products: [], manifest: [] };
  const refreshCategories = new Set((process.env.CATALOG_REFRESH_AMAZON ?? "").split(",").filter(Boolean));
  try {
    cached = JSON.parse(await readFile(cachePath, "utf8"));
  } catch {
    // Begin a resumable verified snapshot below.
  }
  if (cached.products.length > 0) cached = normalizeExternalCatalog(cached, "amazon");
  if (cached.products.length === 36 && refreshCategories.size === 0) {
    validateSourceSnapshot(cached, "amazon", 6);
    await atomicWriteFile(cachePath, `${JSON.stringify(cached, null, 2)}\n`);
    return cached;
  }
  const products = cached.products.filter((product) => !refreshCategories.has(product.categorySlug));
  const keptIds = new Set(products.map((product) => product.id));
  const manifest = cached.manifest.filter((entry) => keptIds.has(entry.productId));
  validatePartialSourceSnapshot({ products, manifest }, "amazon", 6);
  const used = new Set(manifest.map((entry) => entry.externalId));
  const sourceDeadline = Date.now() + 180_000;
  for (const [categorySlug, sources] of Object.entries(amazonSources)) {
    const currentCount = products.filter((product) => product.categorySlug === categorySlug).length;
    if (remainingCategoryQuota(currentCount, 6, `amazon/${categorySlug}`) === 0) continue;
    if (Date.now() > sourceDeadline) throw new Error("Amazon source generation exceeded the 180 second run budget; resume from cache");
    const candidates = [];
    for (const source of sources) {
      const url = `https://www.amazon.com/${source.path}?language=en_US&currency=USD`;
      candidates.push(...parseAmazonCards(await fetchText(url, 2))
        .filter((card) => source.match.test(card.title) && !source.exclude?.test(card.title))
        .slice(0, source.limit ?? Number.POSITIVE_INFINITY));
    }
    const uniqueCandidates = candidates.filter((card, index) => !used.has(card.asin) && candidates.findIndex((candidate) => candidate.asin === card.asin) === index);
    for (let offset = 0; offset < uniqueCandidates.length && products.filter((product) => product.categorySlug === categorySlug).length < 6; offset += 6) {
      if (Date.now() > sourceDeadline) throw new Error("Amazon source generation exceeded the 180 second run budget; resume from cache");
      const hydratedCandidates = await mapLimit(uniqueCandidates.slice(offset, offset + 6), 3, async (card) => {
        try {
          return await hydrateAmazonCard(card, categorySlug);
        } catch (error) {
          console.warn(`Skipping Amazon ${card.asin}: ${error.message}`);
          return null;
        }
      });
      const stillNeeded = remainingCategoryQuota(products.filter((product) => product.categorySlug === categorySlug).length, 6, `amazon/${categorySlug}`);
      for (const hydrated of hydratedCandidates.filter(Boolean).slice(0, stillNeeded)) {
        products.push(hydrated.product);
        manifest.push(hydrated.manifest);
        used.add(hydrated.manifest.externalId);
      }
      validateProductContracts(products, manifest);
      await atomicWriteFile(cachePath, `${JSON.stringify({ products, manifest }, null, 2)}\n`);
    }
    const count = products.filter((product) => product.categorySlug === categorySlug).length;
    if (count !== 6) throw new Error(`Only ${count}/6 qualifying Amazon products for ${categorySlug}`);
  }
  const result = { products, manifest };
  validateSourceSnapshot(result, "amazon", 6);
  await atomicWriteFile(cachePath, `${JSON.stringify(result, null, 2)}\n`);
  return result;
}

function typescriptArray(typeImport, exportName, data) {
  return `import type { ${typeImport} } from "@/lib/api/types";\n\nexport const ${exportName}: ${typeImport}[] = ${JSON.stringify(data, null, 2)};\n`;
}

async function main() {
  const shopify = await buildShopifyProducts();
  const ali = await buildAliProducts();
  const amazon = await buildAmazonProducts();
  const externalProducts = [...ali.products, ...amazon.products];
  const sourceManifest = [...shopify.manifest, ...ali.manifest, ...amazon.manifest];
  validateSnapshot({ products: [...shopify.products, ...externalProducts], manifest: sourceManifest });
  await atomicWriteFile(path.join(root, "lib/data/products.ts"), typescriptArray("Product", "products", shopify.products));
  await atomicWriteFile(path.join(root, "lib/data/external-products.ts"), typescriptArray("Product", "externalProducts", externalProducts));
  await atomicWriteFile(path.join(root, "lib/data/product-source-manifest.ts"), typescriptArray("ProductSourceManifestEntry", "productSourceManifest", sourceManifest));
  console.log(JSON.stringify({ shopify: shopify.products.length, aliexpress: ali.products.length, amazon: amazon.products.length, total: shopify.products.length + externalProducts.length }, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
