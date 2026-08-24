import type { Metadata } from 'next';
import { LegalPage } from '@/components/pages/LegalPage';
import { siteConfig } from '@/config/site';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata(
  'Accessibility',
  'Current accessibility features and limits of the Organize Home development storefront.',
  '/accessibility',
);

export default function AccessibilityPage() {
  return (
    <LegalPage
      eyebrow="Access"
      title="Accessibility"
      intro="Organize Home is being built so core browsing and cart tasks work across input methods and screen sizes. This page reports current measures without claiming certification."
    >
      <section>
        <h2>Keyboard and structure</h2>
        <p>The storefront uses a skip link, semantic landmarks and headings, visible focus styles, keyboard-operable navigation, and focus management for the cart dialog and account tabs.</p>
      </section>
      <section>
        <h2>Motion and responsive layouts</h2>
        <p>Animations respect the reduced-motion preference. Core pages are tested at phone, tablet, and desktop widths, and interactive controls are designed to remain reachable without horizontal page scrolling.</p>
      </section>
      <section>
        <h2>Images and status messages</h2>
        <p>Product imagery includes alternative text, decorative icons are hidden from assistive technology, and Toast feedback uses a polite live region. Automated checks do not replace testing with assistive technologies.</p>
      </section>
      <section>
        <h2>No certification claim</h2>
        <p>This development statement does not claim WCAG certification or complete conformance. Production acceptance must include keyboard, screen-reader, zoom, contrast, reflow, validation, and reduced-motion testing against the final checkout and third-party services.</p>
      </section>
      <section>
        <h2>Feedback channel</h2>
        <p>Accessibility feedback may be sent to <a href={`mailto:${siteConfig.company.supportEmail}`}>{siteConfig.company.supportEmail}</a>.</p>
        <address className="not-italic">{siteConfig.company.addressLines.map((line) => <span key={line} className="block">{line}</span>)}</address>
      </section>
    </LegalPage>
  );
}
