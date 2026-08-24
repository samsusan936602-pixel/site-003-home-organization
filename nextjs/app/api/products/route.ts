import { NextResponse } from "next/server";

import {
  filterAndSortProducts,
  parseProductQuery,
  productFilters,
  ProductQueryError,
} from "@/lib/api/query-products";
import { allProducts } from "@/lib/data/index";

export async function GET(request: Request) {
  try {
    const query = parseProductQuery(new URL(request.url).searchParams);

    if (query.id !== null) {
      const product = allProducts.find((candidate) => candidate.id === query.id);
      if (!product) {
        return NextResponse.json(
          { error: { code: "PRODUCT_NOT_FOUND", message: "Product not found." } },
          { status: 404 },
        );
      }
      return NextResponse.json({ product });
    }

    const matches = filterAndSortProducts(allProducts, query);
    const products = query.limit === null ? matches : matches.slice(0, query.limit);

    return NextResponse.json({
      products,
      count: matches.length,
      total: allProducts.length,
      filters: productFilters(allProducts, query),
    });
  } catch (error) {
    if (error instanceof ProductQueryError) {
      return NextResponse.json(
        {
          error: {
            code: error.code,
            message: error.message,
            details: error.details,
          },
        },
        { status: error.status },
      );
    }
    throw error;
  }
}
