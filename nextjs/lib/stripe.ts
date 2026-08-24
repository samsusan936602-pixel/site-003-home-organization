import Stripe from 'stripe';

let stripe: Stripe | undefined;

export function getStripe() {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) throw new Error('Stripe is not configured.');
  stripe ??= new Stripe(secretKey, { apiVersion: '2026-07-29.dahlia', typescript: true });
  return stripe;
}
