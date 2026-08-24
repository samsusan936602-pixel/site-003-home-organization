import type { Metadata } from 'next';
import { CartPageClient } from '@/components/pages/CartPageClient';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata('Your cart', 'Review products selected in this browser session.', '/cart', { noIndex: true });
export default function CartPage() { return <CartPageClient />; }
