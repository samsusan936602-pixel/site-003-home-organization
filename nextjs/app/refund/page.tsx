import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage } from '@/components/pages/LegalPage';
import { siteConfig } from '@/config/site';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata('Refund policy', 'Refund timing and conditions for RAMIREZ TRADE LLC orders.', '/refund');

export default function RefundPage() {
  return (
    <LegalPage title="Refund policy" intro="This policy explains what happens after an eligible return or order cancellation is approved.">
      <section><h2>How to request a refund</h2><p>Begin with the <Link href="/returns">Returns process</Link> or email <a href={`mailto:${siteConfig.company.supportEmail}`}>{siteConfig.company.supportEmail}</a>. Include your order number and the reason for the request. Do not send an item without written return instructions.</p></section>
      <section><h2>Eligibility</h2><p>Eligible change-of-mind returns must meet the conditions on the Returns page, including a request within {siteConfig.shipping.returnsWindowDays} calendar days of delivery and return of the unused, complete item. This policy does not limit rights that cannot be waived under applicable law.</p></section>
      <section><h2>Refund amount</h2><p>For an approved eligible return, we refund the item price and applicable tax. Original shipping charges and customer-paid return shipping are not refundable for a change-of-mind return. If we confirm that an item was damaged, defective, incorrect, or incomplete because of our error, we will address eligible shipping costs as part of the resolution.</p></section>
      <section><h2>Inspection and timing</h2><p>After we receive an authorized return, we inspect it and notify you of the approval or denial. Approved refunds are issued to the original payment method within 7 business days after inspection. Your bank or card issuer may take additional time to post the credit.</p></section>
      <section><h2>Cancellation before shipment</h2><p>If a cancellation is confirmed before an order ships, we refund the amount paid to the original payment method. For shipment delays, see the options described in the <Link href="/shipping">Shipping and delivery policy</Link>.</p></section>
      <section><h2>Chargeback and payment questions</h2><p>Please contact us first so we can investigate an order issue. This does not affect any rights you may have with your card issuer or payment provider.</p></section>
    </LegalPage>
  );
}
