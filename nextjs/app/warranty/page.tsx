import type { Metadata } from 'next';
import { LegalPage } from '@/components/pages/LegalPage';
import { siteConfig } from '@/config/site';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata(
  'Product warranty information',
  'The current warranty boundary for products shown by Organize Home.',
  '/warranty',
);

export default function WarrantyPage() {
  return (
    <LegalPage
      title="Product warranty information"
      intro="Warranty coverage must be specific to a product, provider, territory, duration, and remedy. We do not add a blanket warranty where product documentation does not provide one."
    >
      <section>
        <h2>No separate written commercial warranty</h2>
        <p>RAMIREZ TRADE LLC has not issued a separate written product warranty. A product appearing on the site does not by itself create a promise of repair, replacement, lifetime coverage, or performance beyond rights provided by law.</p>
      </section>
      <section>
        <h2>Manufacturer coverage</h2>
        <p>A manufacturer or original brand may offer separate coverage, but it applies only when current product-specific documentation identifies the warrantor, eligible purchaser, territory, duration, coverage, exclusions, and claim process. Source-retailer wording is not automatically an Organize Home warranty.</p>
      </section>
      <section>
        <h2>Proof and claim handling</h2>
        <p>For product-specific warranty questions, contact support with your order number and any applicable product documentation. A manufacturer may require proof of purchase, photographs, troubleshooting, or a separate claim process.</p>
      </section>
      <section>
        <h2>Normal wear and product care</h2>
        <p>Care instructions, intended household use, installation requirements, normal wear, misuse, modification, and accidental damage can affect product-specific coverage only when the applicable warranty clearly says so.</p>
      </section>
      <section>
        <h2>Statutory rights</h2>
        <p>This notice does not exclude or reduce consumer rights that cannot be waived under applicable law.</p>
      </section>
      <section>
        <h2>Warranty questions</h2>
        <p>Product-specific warranty questions may be sent to <a href={`mailto:${siteConfig.company.supportEmail}`}>{siteConfig.company.supportEmail}</a>. Contacting support does not create coverage or alter manufacturer terms.</p>
      </section>
    </LegalPage>
  );
}
