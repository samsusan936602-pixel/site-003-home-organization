import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage } from '@/components/pages/LegalPage';
import { siteConfig } from '@/config/site';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata('Shipping and delivery', 'US shipping, processing, and delivery information for RAMIREZ TRADE LLC.', '/shipping');

export default function ShippingPage() {
  const { shipping } = siteConfig;
  return (
    <LegalPage title="Shipping and delivery" intro="RAMIREZ TRADE LLC currently ships physical orders to addresses in the United States only.">
      <section>
        <h2>Processing and delivery estimates</h2>
        <p>Orders are normally processed within {shipping.processingBusinessDays} business days after successful payment. After dispatch, standard carrier transit is estimated at {shipping.deliveryBusinessDays.minimum}–{shipping.deliveryBusinessDays.maximum} business days. Processing and transit estimates exclude weekends and U.S. federal holidays and are estimates, not delivery guarantees.</p>
      </section>
      <section>
        <h2>Destinations and shipping fees</h2>
        <p>We ship only within the United States. Standard shipping is ${shipping.standardShippingRate.toFixed(2)} for orders below ${shipping.freeShippingThreshold.toFixed(2)}, and standard shipping is free for merchandise subtotals of ${shipping.freeShippingThreshold.toFixed(2)} or more. The applicable amount is shown in Checkout before payment.</p>
      </section>
      <section>
        <h2>Tracking and delivery issues</h2>
        <p>When tracking is available from the carrier, it will be sent to the email address used at checkout. If an order arrives damaged, incomplete, or incorrect, keep the item and packaging and contact us promptly through the <Link href="/order-issues">Order issues process</Link>.</p>
      </section>
      <section>
        <h2>Address changes and cancellation</h2>
        <p>Contact <a href={`mailto:${siteConfig.company.supportEmail}`}>{siteConfig.company.supportEmail}</a> as soon as possible for an address correction or cancellation request. We will try to help before fulfillment begins, but cannot promise changes or cancellation once an order has entered processing or has been shipped.</p>
      </section>
      <section>
        <h2>Delays and customer choice</h2>
        <p>If we cannot ship within the stated estimate, we will contact you with a revised date and available options. Where required, you may consent to the delay or cancel the unshipped order for a refund.</p>
      </section>
      <section>
        <h2>Taxes</h2>
        <p>Checkout is in U.S. dollars. Applicable sales tax is calculated at Checkout from the shipping address when required by our tax configuration. No international duties or import charges apply because we do not ship outside the United States.</p>
      </section>
      <section>
        <h2>Shipping support</h2>
        <p>For shipping questions, email <a href={`mailto:${siteConfig.company.supportEmail}`}>{siteConfig.company.supportEmail}</a> and include your order number when available.</p>
      </section>
    </LegalPage>
  );
}
