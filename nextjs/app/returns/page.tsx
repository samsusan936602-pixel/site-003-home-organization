import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2, PackageCheck, RotateCcw, Send } from 'lucide-react';
import { RevealOnScroll } from '@/components/animations/RevealOnScroll';
import { siteConfig } from '@/config/site';
import { pageMetadata } from '@/lib/seo';

const returnWindowDays = siteConfig.shipping.returnsWindowDays;

export const metadata: Metadata = pageMetadata('Returns process', `${returnWindowDays}-day return-request process for RAMIREZ TRADE LLC orders.`, '/returns');

const steps = [
  [Send, 'Request a return', 'Email support within the stated window with your order number and the reason for the request.'],
  [RotateCcw, 'Receive authorization', 'Eligible requests receive a return authorization, the correct return address, and packing directions.'],
  [PackageCheck, 'Pack the item', 'Return the product unused and complete, with all included parts and original packaging where practical.'],
  [CheckCircle2, 'Inspection and outcome', 'We inspect the returned item and notify you of the refund decision.'],
] as const;

export default function ReturnsPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <RevealOnScroll>
        <p className="section-kicker">Returns</p>
        <h1 className="text-5xl font-semibold tracking-[-.055em]">A clear path back.</h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-muted">Request a return within {returnWindowDays} calendar days after delivery. Starting a request does not itself approve a return or refund.</p>
      </RevealOnScroll>
      <RevealOnScroll delay={.05} className="mt-12 grid gap-4 sm:grid-cols-2">
        {steps.map(([Icon, title, copy], index) => <article key={title} className="card-brand p-6"><p className="text-xs font-semibold text-primary">0{index + 1}</p><Icon size={23} className="mt-6 text-accent" aria-hidden="true" /><h2 className="mt-4 text-xl font-semibold">{title}</h2><p className="mt-2 text-sm leading-6 text-muted">{copy}</p></article>)}
      </RevealOnScroll>
      <RevealOnScroll className="mt-10 border-t border-border pt-8">
        <h2 className="text-2xl font-semibold">Eligibility at a glance</h2>
        <ul className="mt-5 grid gap-3 text-sm leading-6 text-muted sm:grid-cols-2"><li>Request begins within {returnWindowDays} calendar days of delivery.</li><li>Item is unused and has not been installed.</li><li>All included parts are returned.</li><li>Proof of purchase can be matched to the request.</li></ul>
        <p className="mt-7 text-sm text-muted">The <Link href="/refund" className="link-underline text-primary">Refund policy</Link> explains the approval and payment stage.</p>
        <p className="mt-7 text-sm text-muted">Start at <a className="link-underline text-primary" href={`mailto:${siteConfig.company.supportEmail}`}>{siteConfig.company.supportEmail}</a>. Do not mail a return until support provides the return authorization and address in writing.</p>
      </RevealOnScroll>
      <RevealOnScroll className="mt-10 grid gap-6 border-t border-border pt-8 sm:grid-cols-2">
        <section><h2 className="text-xl font-semibold">Return shipping</h2><p className="mt-3 text-sm leading-6 text-muted">For an eligible change-of-mind return, the customer pays return shipping. We provide or reimburse reasonable return shipping for items that are damaged, defective, incorrect, or incomplete because of our error, after review.</p></section>
        <section><h2 className="text-xl font-semibold">Exchanges</h2><p className="mt-3 text-sm leading-6 text-muted">We may handle an eligible exchange as a return and a new order, subject to availability and the price then shown on the site.</p></section>
        <section><h2 className="text-xl font-semibold">Damaged, incorrect, or incomplete items</h2><p className="mt-3 text-sm leading-6 text-muted">These are order problems, not change-of-mind returns. Keep the item and packaging and use the <Link href="/order-issues" className="link-underline text-primary">Order issues process</Link> before sending anything.</p></section>
        <section><h2 className="text-xl font-semibold">Unauthorized returns</h2><p className="mt-3 text-sm leading-6 text-muted">Items sent without an approved request may be delayed, refused, or sent to the wrong location. Wait for written instructions.</p></section>
      </RevealOnScroll>
    </div>
  );
}
