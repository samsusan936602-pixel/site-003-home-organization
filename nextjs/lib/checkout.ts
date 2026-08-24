import { allProducts } from './data/index';
import { siteConfig } from '../config/site';

export const FREE_SHIPPING_THRESHOLD_CENTS = Math.round(siteConfig.shipping.freeShippingThreshold * 100);
export const STANDARD_SHIPPING_CENTS = Math.round(siteConfig.shipping.standardShippingRate * 100);
const MAX_LINE_ITEM_QUANTITY = 20;
const MAX_CART_ITEMS = 25;

export interface CheckoutCartItem {
  productId: string;
  variant: string;
  qty: number;
}

export interface CheckoutLineItem {
  price_data: {
    currency: 'usd';
    product_data: { name: string; images?: string[] };
    unit_amount: number;
  };
  quantity: number;
}

export interface CheckoutOrder {
  lineItems: CheckoutLineItem[];
  subtotalCents: number;
  shippingAmountCents: number;
}

function asCartItem(value: unknown): CheckoutCartItem {
  if (!value || typeof value !== 'object') throw new Error('Cart item is invalid.');
  const item = value as Record<string, unknown>;
  if (typeof item.productId !== 'string' || typeof item.variant !== 'string') throw new Error('Cart item is invalid.');
  if (!Number.isInteger(item.qty) || (item.qty as number) < 1 || (item.qty as number) > MAX_LINE_ITEM_QUANTITY) {
    throw new Error('Cart item quantity is invalid.');
  }
  return { productId: item.productId, variant: item.variant, qty: item.qty as number };
}

export function buildCheckoutOrder(value: unknown): CheckoutOrder {
  if (!Array.isArray(value) || value.length === 0 || value.length > MAX_CART_ITEMS) throw new Error('Cart is unavailable.');

  const requestedItems = value.map(asCartItem);
  const mergedItems = new Map<string, CheckoutCartItem>();
  for (const item of requestedItems) {
    const key = `${item.productId}\u0000${item.variant}`;
    const existing = mergedItems.get(key);
    const qty = (existing?.qty ?? 0) + item.qty;
    if (qty > MAX_LINE_ITEM_QUANTITY) throw new Error('Cart item quantity is invalid.');
    mergedItems.set(key, { ...item, qty });
  }

  let subtotalCents = 0;
  const lineItems = Array.from(mergedItems.values()).map((item) => {
    const product = allProducts.find((candidate) => candidate.id === item.productId);
    const variant = product?.variants.find((candidate) => candidate.title === item.variant && candidate.available);
    if (!product || !variant) throw new Error('A cart item is unavailable.');

    const unitAmount = Math.round(variant.price * 100);
    subtotalCents += unitAmount * item.qty;
    return {
      price_data: {
        currency: 'usd' as const,
        product_data: { name: product.title, ...(product.images[0] ? { images: [product.images[0]] } : {}) },
        unit_amount: unitAmount,
      },
      quantity: item.qty,
    };
  });

  return {
    lineItems,
    subtotalCents,
    shippingAmountCents: subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : STANDARD_SHIPPING_CENTS,
  };
}
