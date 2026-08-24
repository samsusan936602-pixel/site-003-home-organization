export function getStripePublishableKey(value = process.env.STRIPE_PUBLISHABLE_KEY) {
  return value?.startsWith('pk_') ? value : null;
}
