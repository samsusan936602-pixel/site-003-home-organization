import { NextResponse } from "next/server";

import { siteConfig } from "@/config/site";
import { allProducts } from "@/lib/data/index";

export async function GET() {
  const categories = siteConfig.categories.map((category) => ({
    id: category.id,
    slug: category.slug,
    name: category.name,
    description: category.description,
    count: allProducts.filter((product) => product.categorySlug === category.slug).length,
  }));

  return NextResponse.json({ categories });
}
