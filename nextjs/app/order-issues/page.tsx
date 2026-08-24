import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage } from '@/components/pages/LegalPage';
import { siteConfig } from '@/config/site';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata('Order issues', 'How RAMIREZ TRADE LLC reviews damaged, incorrect, incomplete, or missing orders.', '/order-issues');

export default function OrderIssuesPage() {
  return (
    <LegalPage title="Order issues" intro="Order problems follow a different path from a change-of-mind return.">
      <section><h2>Damaged, incorrect, or incomplete orders</h2><p>Report the issue promptly to <a href={`mailto:${siteConfig.company.supportEmail}`}>{siteConfig.company.supportEmail}</a>. Keep the item and packaging until we provide written instructions. After review, the available resolution may include a replacement, missing-part shipment, refund, or another appropriate remedy.</p></section>
      <section><h2>Evidence that may be requested</h2><p>We may ask for the order number, delivery address, photographs of the product and packaging, shipping-label details, and a description of the issue. We request only information reasonably needed to investigate the order.</p></section>
      <section><h2>Packages marked delivered</h2><p>Check the delivery address, household or building, and carrier tracking first. If the package remains missing, contact us promptly so we can review the order and carrier information. A marked-delivered scan does not automatically determine the outcome.</p></section>
      <section><h2>Orders lost before delivery</h2><p>Contact us if tracking stops or a carrier reports a problem. We will review the shipment and provide the applicable resolution under the circumstances and applicable law.</p></section>
      <section><h2>Do not send an item without instructions</h2><p>An order issue may require a different return address or no return at all. Wait for written instructions. Change-of-mind requests follow the <Link href="/returns">Returns process</Link>.</p></section>
    </LegalPage>
  );
}
