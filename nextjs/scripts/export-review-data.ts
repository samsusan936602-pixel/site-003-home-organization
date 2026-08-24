import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { categories } from '@/config/site';
import { allProducts } from '@/lib/data';

const outputDirectory = resolve(process.cwd(), 'data');

await mkdir(outputDirectory, { recursive: true });
await Promise.all([
  writeFile(resolve(outputDirectory, 'products.json'), `${JSON.stringify({ products: allProducts }, null, 2)}\n`, 'utf8'),
  writeFile(resolve(outputDirectory, 'categories.json'), `${JSON.stringify({ categories }, null, 2)}\n`, 'utf8'),
]);

console.log(`Exported ${allProducts.length} products and ${categories.length} categories for factory self-review.`);
