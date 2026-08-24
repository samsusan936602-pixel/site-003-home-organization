import type Stripe from 'stripe';
import type { CheckoutOrder } from './checkout';
import { siteConfig } from '../config/site';

export function createEmbeddedCheckoutParams(order: CheckoutOrder, siteUrl: string): Stripe.Checkout.SessionCreateParams {
  const isFreeShipping = order.shippingAmountCents === 0;

  return {
    mode: 'payment',
    ui_mode: 'embedded_page',
    redirect_on_completion: 'always',
    return_url: `${siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    customer_creation: 'always',
    billing_address_collection: 'required',
    automatic_tax: { enabled: true },
    shipping_address_collection: { allowed_countries: ['US'] },
    line_items: order.lineItems,
    shipping_options: [{
      shipping_rate_data: {
        type: 'fixed_amount',
        display_name: isFreeShipping ? 'Free standard shipping' : 'Standard shipping',
        fixed_amount: { amount: order.shippingAmountCents, currency: 'usd' },
        delivery_estimate: {
          minimum: { unit: 'business_day', value: siteConfig.shipping.deliveryBusinessDays.minimum },
          maximum: { unit: 'business_day', value: siteConfig.shipping.deliveryBusinessDays.maximum },
        },
      },
    }],
    metadata: { storefront: 'ramireztrade.com', fulfillment: 'manual' },
  };
}
