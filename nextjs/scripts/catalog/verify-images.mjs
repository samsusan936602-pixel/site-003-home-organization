import { readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();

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

export async function checkImage(url, fetchImpl = fetch) {
  const request = async (method, headers = {}) => {
    const response = await fetchImpl(url, {
      method,
      headers,
      redirect: "follow",
      signal: AbortSignal.timeout(12_000),
    });
    const mime = response.headers.get("content-type") ?? "";
    if (method === "GET") await response.body?.cancel();
    return { ok: response.ok && mime.toLowerCase().startsWith("image/"), status: response.status, mime, method };
  };

  try {
    const head = await request("HEAD");
    if (head.ok) return head;
  } catch {
    // Some CDNs reject or do not implement HEAD. Use the bounded GET below.
  }

  let lastResult = { ok: false, status: 0, mime: "", method: "GET", error: "Image request failed" };
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      lastResult = await request("GET", { Range: "bytes=0-2047" });
      if (lastResult.ok) return lastResult;
    } catch (error) {
      lastResult = { ok: false, status: 0, mime: "", method: "GET", error: error.message };
    }
    if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, attempt * 150));
  }
  return lastResult;
}

function parseArrayExport(source, exportName) {
  const marker = source.indexOf(`export const ${exportName}`);
  const start = source.indexOf("[", source.indexOf("=", marker));
  const end = source.indexOf("\n];", start) + 1;
  return JSON.parse(source.slice(start, end + 1));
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

async function main() {
  const shopify = parseArrayExport(await readFile(path.join(root, "lib/data/products.ts"), "utf8"), "products");
  const external = parseArrayExport(await readFile(path.join(root, "lib/data/external-products.ts"), "utf8"), "externalProducts");
  const manifest = parseArrayExport(await readFile(path.join(root, "lib/data/product-source-manifest.ts"), "utf8"), "productSourceManifest");
  const sourceById = new Map(manifest.map((entry) => [entry.productId, entry.sourceKind]));
  const products = [...shopify, ...external];
  const checkedAt = new Date().toISOString();
  const results = await mapLimit(products, 4, async (product) => ({
    productId: product.id,
    sourceKind: sourceById.get(product.id),
    url: product.images[0],
    ...(await checkImage(product.images[0])),
  }));
  const summary = {
    checkedAt,
    checked: results.length,
    passed: results.filter((result) => result.ok).length,
    failed: results.filter((result) => !result.ok).length,
    bySource: Object.fromEntries(["shopify", "aliexpress", "amazon"].map((sourceKind) => [sourceKind, {
      checked: results.filter((result) => result.sourceKind === sourceKind).length,
      passed: results.filter((result) => result.sourceKind === sourceKind && result.ok).length,
      failed: results.filter((result) => result.sourceKind === sourceKind && !result.ok).length,
    }])),
  };
  const report = { summary, failures: results.filter((result) => !result.ok), results };
  await atomicWriteFile(path.join(root, "scripts/catalog/image-verification-report.json"), `${JSON.stringify(report, null, 2)}\n`);
  if (summary.failed === 0) {
    const stampedManifest = manifest.map((entry) => ({ ...entry, imageCheckedAt: checkedAt }));
    const manifestSource = `import type { ProductSourceManifestEntry } from "@/lib/api/types";\n\nexport const productSourceManifest: ProductSourceManifestEntry[] = ${JSON.stringify(stampedManifest, null, 2)};\n`;
    await atomicWriteFile(path.join(root, "lib/data/product-source-manifest.ts"), manifestSource);
    for (const cacheName of ["shopify-selected.json", "aliexpress-selected.json", "amazon-selected.json"]) {
      const cachePath = path.join(root, "scripts/catalog", cacheName);
      const cache = JSON.parse(await readFile(cachePath, "utf8"));
      const stamps = new Map(stampedManifest.map((entry) => [entry.productId, entry.imageCheckedAt]));
      cache.manifest = cache.manifest.map((entry) => ({ ...entry, imageCheckedAt: stamps.get(entry.productId) ?? entry.imageCheckedAt }));
      await atomicWriteFile(cachePath, `${JSON.stringify(cache, null, 2)}\n`);
    }
  }
  console.log(JSON.stringify(summary, null, 2));
  if (summary.failed > 0) process.exitCode = 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
