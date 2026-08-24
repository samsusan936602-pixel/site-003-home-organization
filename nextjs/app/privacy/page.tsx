import type { Metadata } from 'next';
import { LegalPage } from '@/components/pages/LegalPage';
import { siteConfig } from '@/config/site';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata('Privacy policy', 'How RAMIREZ TRADE LLC handles website and order information.', '/privacy');

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" intro="This policy describes the information we use to operate the storefront, process orders, and support customers.">
      <section><h2>Data inventory</h2><p>We receive information you provide for an order, such as your name, email address, shipping and billing address, phone number when supplied, products ordered, and order status. Our hosting and security systems may create technical logs such as IP address, request time, browser details, and requested path. A cookie-information preference and cart selections may be stored locally in your browser.</p></section>
      <section><h2>Payments</h2><p>Payment-card details are collected by Stripe in its hosted embedded Checkout and are not entered into or stored by our website server. We receive the order and customer details Stripe provides so we can fulfill and support your purchase.</p></section>
      <section><h2>How information is used</h2><p>We use information to process payment, calculate applicable tax, arrange shipping, send order and support communications, prevent fraud and abuse, comply with legal obligations, and operate and improve the site.</p></section>
      <section><h2>Sharing and sale</h2><p>We share information with service providers only as needed to operate the store, including Stripe for payments and tax calculation, Brevo for transactional email, hosting and security providers, and carriers or fulfillment providers for delivery. We do not sell personal information or share it for cross-context behavioral advertising.</p></section>
      <section><h2>Retention</h2><p>We retain order, support, and technical information only as long as reasonably necessary for fulfillment, customer service, security, accounting, legal compliance, and dispute resolution. Local browser data remains until you clear it or your browser removes it.</p></section>
      <section><h2>Security</h2><p>We use reasonable administrative and technical measures designed to protect information, but no internet transmission or storage system is completely secure. Limit email messages to information needed for support and do not email payment-card details.</p></section>
      <section><h2>Children</h2><p>This site is not directed to children. We do not knowingly collect personal information from children under 13. If you believe a child has provided us personal information, contact us so we can review the request.</p></section>
      <section><h2>Browser signals</h2><p>We do not run targeted-advertising profiles. If we add advertising or analytics that changes how browser privacy signals apply, we will update this policy and related controls.</p></section>
      <section><h2>State privacy rights</h2><p>Depending on your state and applicable law, you may have rights to request access, correction, deletion, portability, or to appeal a privacy decision. To make a request, email us from the address associated with your order. We may need to verify your identity before responding.</p></section>
      <section><h2>Policy changes and contact</h2><p>This website is operated by {siteConfig.company.legalName}. Privacy and support requests may be sent to <a href={`mailto:${siteConfig.company.supportEmail}`}>{siteConfig.company.supportEmail}</a>.</p><address className="not-italic">{siteConfig.company.addressLines.map((line) => <span key={line} className="block">{line}</span>)}</address><p>Material changes will be posted on this page.</p></section>
    </LegalPage>
  );
}
