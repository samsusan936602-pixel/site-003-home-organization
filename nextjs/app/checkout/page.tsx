import type { Metadata } from 'next';
import { CheckoutPageClient } from '@/components/pages/CheckoutPageClient';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata('Secure checkout', 'Complete your US order securely with Stripe Checkout.', '/checkout', { noIndex: true });
export default function CheckoutPage() { return <CheckoutPageClient />; }
