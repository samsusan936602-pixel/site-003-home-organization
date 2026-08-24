import type { Metadata } from 'next';
import { CheckoutSuccessClient } from '@/components/pages/CheckoutSuccessClient';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata('Order received', 'Your Ramirez Trade order has been received.', '/checkout/success', { noIndex: true });

export default function CheckoutSuccessPage() {
  return <CheckoutSuccessClient />;
}
