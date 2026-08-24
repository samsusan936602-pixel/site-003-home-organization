import type { Metadata } from 'next';
import { LegalPage } from '@/components/pages/LegalPage';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata(
  'Review transparency',
  'How Organize Home sources, summarizes, labels, and displays external product reviews.',
  '/review-policy',
);

export default function ReviewPolicyPage() {
  return (
    <LegalPage
      eyebrow="Transparency"
      title="How review sourcing works"
      intro="The current catalog has no Organize Home customer orders. Public review summaries are therefore labeled according to the external source where the experience was recorded."
    >
      <section>
        <h2>Verified on source marketplace</h2>
        <p>This label means the original marketplace marked the reviewer as a verified purchaser. It does not mean the reviewer purchased from Organize Home, and it is not an Organize Home verification program.</p>
      </section>
      <section>
        <h2>A selected promotional subset</h2>
        <p>The three homepage testimonials are a selected promotional subset of traceable external reviews, not all reviews submitted for those products and not a statistically representative sample. Product pages publish only reviews that meet the current traceability rules.</p>
      </section>
      <section>
        <h2>Summaries and source records</h2>
        <p>Review text may be shortened into a faithful summary for space and clarity without changing the reviewer&apos;s expressed experience. The external review URL, product mapping, and capture record remain in the internal source audit manifest and are not exposed through the public products API.</p>
      </section>
      <section>
        <h2>No incentives from Organize Home</h2>
        <p>Organize Home did not pay, discount, gift, or otherwise reward the displayed reviewers. If a future review has a material connection or incentive, that relationship must be displayed clearly beside the review.</p>
      </section>
      <section>
        <h2>Future first-party reviews</h2>
        <p>Collecting Organize Home customer reviews will require real orders, a moderation policy that treats positive and negative sentiment consistently, disclosure controls, reporting tools, and a process for suspected fraud. None is active in this preview.</p>
      </section>
    </LegalPage>
  );
}

