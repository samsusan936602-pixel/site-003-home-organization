import type { Metadata } from 'next';
import { LegalPage } from '@/components/pages/LegalPage';
import { siteConfig } from '@/config/site';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata('Contact', `Support for ${siteConfig.name}, operated by ${siteConfig.company.legalName}.`, '/contact');

export default function ContactPage() {
  return (
    <LegalPage eyebrow="Support" title="Contact RAMIREZ TRADE LLC" intro="Email is our public support channel for orders, shipping, returns, and general questions.">
      <section><h2>Email support</h2><p><a href={`mailto:${siteConfig.company.supportEmail}`}>{siteConfig.company.supportEmail}</a></p></section>
      <section><h2>Business mailing address</h2><address className="not-italic">{siteConfig.company.addressLines.map((line) => <span key={line} className="block">{line}</span>)}</address></section>
      <section><h2>Return authorization</h2><p>Do not mail returns to the business mailing address. Email support first; an eligible return will receive a return authorization and the correct return address in writing.</p></section>
      <section><h2>Order support</h2><p>For order status, address changes, cancellations, or delivery problems, email us with your order number and the email address used at checkout.</p></section>
    </LegalPage>
  );
}
