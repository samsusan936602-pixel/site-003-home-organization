import assert from 'node:assert/strict';
import test from 'node:test';
import { allProducts } from '../lib/data/index';
import { buildCheckoutOrder, FREE_SHIPPING_THRESHOLD_CENTS, STANDARD_SHIPPING_CENTS } from '../lib/checkout';
import { createEmbeddedCheckoutParams } from '../lib/stripe-session';
import { getStripePublishableKey } from '../lib/stripe-public';

const firstProduct = allProducts[0];
const firstVariant = firstProduct.variants[0];

test('uses catalog prices instead of browser-supplied prices', () => {
  const order = buildCheckoutOrder([{ productId: firstProduct.id, variant: firstVariant.title, qty: 1 }]);

  assert.equal(order.subtotalCents, Math.round(firstVariant.price * 100));
  assert.equal(order.lineItems[0].price_data.currency, 'usd');
  assert.equal(order.lineItems[0].price_data.unit_amount, Math.round(firstVariant.price * 100));
});

test('charges the published flat shipping rate below the free-shipping threshold', () => {
  const order = buildCheckoutOrder([{ productId: firstProduct.id, variant: firstVariant.title, qty: 1 }]);

  assert.ok(order.subtotalCents < FREE_SHIPPING_THRESHOLD_CENTS);
  assert.equal(order.shippingAmountCents, STANDARD_SHIPPING_CENTS);
});

test('offers free shipping at or above the published threshold', () => {
  const quantity = Math.ceil(FREE_SHIPPING_THRESHOLD_CENTS / Math.round(firstVariant.price * 100));
  const order = buildCheckoutOrder([{ productId: firstProduct.id, variant: firstVariant.title, qty: quantity }]);

  assert.ok(order.subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS);
  assert.equal(order.shippingAmountCents, 0);
});

test('rejects unknown products and invalid quantities', () => {
  assert.throws(() => buildCheckoutOrder([{ productId: 'not-a-product', variant: 'Default Title', qty: 1 }]), /unavailable/i);
  assert.throws(() => buildCheckoutOrder([{ productId: firstProduct.id, variant: firstVariant.title, qty: 0 }]), /quantity/i);
});

test('creates an embedded USD checkout session with US shipping and automatic tax', () => {
  const order = buildCheckoutOrder([{ productId: firstProduct.id, variant: firstVariant.title, qty: 1 }]);
  const params = createEmbeddedCheckoutParams(order, 'https://ramireztrade.com');

  assert.equal(params.ui_mode, 'embedded_page');
  assert.equal(params.mode, 'payment');
  assert.equal(params.automatic_tax?.enabled, true);
  assert.deepEqual(params.shipping_address_collection?.allowed_countries, ['US']);
  assert.equal(params.return_url, 'https://ramireztrade.com/checkout/success?session_id={CHECKOUT_SESSION_ID}');
  assert.equal(params.shipping_options?.[0].shipping_rate_data?.fixed_amount?.amount, STANDARD_SHIPPING_CENTS);
});

test('only exposes a valid Stripe publishable key to the checkout client', () => {
  assert.equal(getStripePublishableKey('pk_live_example'), 'pk_live_example');
  assert.equal(getStripePublishableKey('sk_live_example'), null);
  assert.equal(getStripePublishableKey(undefined), null);
});
