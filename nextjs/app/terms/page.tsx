import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage } from '@/components/pages/LegalPage';
import { siteConfig } from '@/config/site';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata('Terms of use', 'Terms for shopping with RAMIREZ TRADE LLC.', '/terms');

export default function TermsPage() {
  return (
    <LegalPage title="Terms of use" intro="These terms apply to purchases and use of this website operated by RAMIREZ TRADE LLC.">
      <section><h2>Eligibility and service boundary</h2><p>You may use this site and place an order only if you can form a binding contract and provide a shipping address in the United States. We sell physical products for personal, lawful use and may refuse or cancel orders where permitted by law.</p></section>
      <section><h2>Website operator and contact</h2><p>This website is operated by {siteConfig.company.legalName}. Support questions may be sent to <a href={`mailto:${siteConfig.company.supportEmail}`}>{siteConfig.company.supportEmail}</a>.</p><address className="not-italic">{siteConfig.company.addressLines.map((line) => <span key={line} className="block">{line}</span>)}</address></section>
      <section><h2>Product information, prices, and availability</h2><p>We aim to keep product information, prices, and availability accurate, but errors can occur. The server recalculates product and shipping prices from the current catalog when Checkout starts; browser-supplied prices are not accepted. We may correct errors, cancel an affected order, and refund amounts paid if an item is unavailable or information was materially incorrect.</p></section>
      <section><h2>Orders, payments, taxes, and cancellation</h2><p>All prices and payments are in U.S. dollars. Stripe securely collects payment, address, and tax information in Checkout. A successful payment creates an order for manual fulfillment; we will send order updates to the email supplied at Checkout. Applicable sales tax is calculated automatically based on the shipping address where required by our tax configuration. Contact us promptly for a cancellation or address-change request; changes are not guaranteed after processing begins.</p></section>
      <section id="shipping"><h2>Shipping and delivery</h2><p>We ship only within the United States. Read the <Link href="/shipping">Shipping and delivery page</Link> for fees, processing and transit estimates, tracking, and delay options.</p></section>
      <section><h2>Returns and refunds</h2><p>Return requests must begin within {siteConfig.shipping.returnsWindowDays} calendar days after delivery and are subject to the <Link href="/returns">Returns process</Link> and <Link href="/refund">Refund policy</Link>. Those policies do not override rights that may apply under governing law.</p></section>
      <section><h2>Third-party links and services</h2><p>Payments are processed by Stripe. Carriers, payment providers, and other third-party services operate under their own terms and policies. Links to third-party sites are provided for convenience and are not controlled by us.</p></section>
      <section><h2>Intellectual property and acceptable use</h2><p>Do not interfere with the site, attempt unauthorized access, impersonate another person, or misuse its content. Brand elements, product photography, descriptions, and third-party marks remain subject to their respective rights.</p></section>
      <section><h2>Warranty boundary</h2><p>No separate written commercial warranty is offered by RAMIREZ TRADE LLC unless product-specific documentation says otherwise. Read the <Link href="/warranty">Product warranty information</Link>.</p></section>
      <section><h2>Rights that cannot be waived</h2><p>Nothing in these terms excludes or limits consumer rights, remedies, or liabilities that cannot lawfully be excluded.</p></section>
      <section><h2>Changes to these terms</h2><p>We may update these terms by posting the new version on this page. The terms in effect when you place an order apply to that order unless law requires otherwise.</p></section>
    </LegalPage>
  );
}
