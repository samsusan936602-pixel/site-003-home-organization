# Organize Home Policy Suite Completion Design

## Objective

Bring the development storefront's policy information architecture up to the standard of strong direct-to-consumer home-goods stores without inventing company, fulfillment, payment, warranty, or legal facts that have not been supplied.

This work remains a development-policy consistency review, not jurisdiction-specific legal advice. Production launch remains blocked on verified company identity, support details, fulfillment terms, payment-provider terms, and legal review.

## Evidence and Benchmark

The structure is informed by current public policy patterns from Our Place, Material Kitchen, Schoolhouse, Yamazaki Home, and The Container Store, plus current FTC guidance for online returns, shipping promises, warranties, and consumer reviews.

The implementation will adopt the useful patterns:

- dedicated shipping and order-help pages;
- exact separation of return request, eligibility review, and refund processing;
- product-warranty boundaries stated before purchase;
- review-source transparency;
- policy navigation that is reachable from the Footer;
- plain-language summaries before detailed text.

It will not copy retailer-specific fees, timeframes, warranty coverage, addresses, carriers, or legal clauses.

## Information Architecture

Keep the existing pages:

- `/returns`
- `/refund`
- `/terms`
- `/privacy`

Add five public development-policy pages:

- `/shipping` — shipping and delivery plan, tracking, address changes, delays, destination and fee blockers.
- `/order-issues` — damaged, incorrect, incomplete, lost, and marked-delivered order handling.
- `/warranty` — no Organize Home written commercial warranty is active; manufacturer coverage only when specifically documented.
- `/review-policy` — how external reviews are selected, summarized, labeled, and retained.
- `/accessibility` — current accessibility features, known limits, and the pending feedback channel.

Footer Help links:

- Returns
- Refunds
- Shipping & delivery
- Order issues
- Warranty

Footer Legal links:

- Privacy
- Terms
- Accessibility
- Review transparency
- Cookie information

## Existing Page Improvements

### Returns

Keep the seven-calendar-day request window. Add explicit sections for:

- request deadline versus approval;
- unused, uninstalled, complete-item condition;
- proof of purchase;
- exchanges;
- damaged, incorrect, or incomplete orders routed to `/order-issues`;
- return shipping, exclusions, restocking fees, support channel, and address as launch blockers;
- no unauthorized returns.

### Refunds

Explain:

- refunds follow an approved return or documented order issue;
- refund destination is the original payment method once a real provider exists;
- inspection and merchant processing are separate from bank posting;
- original and return shipping treatment remains a launch decision;
- no fixed processing promise is displayed before a provider is connected.

### Terms

Add sections for:

- eligibility and development-service boundary;
- product information, source snapshots, price, and inventory corrections;
- orders, taxes, payments, and cancellation status;
- shipping and delivery;
- returns and refunds;
- third-party links and product media;
- intellectual property and acceptable use;
- warranty boundary;
- non-waivable consumer rights;
- changes and production contact blocker.

Do not add arbitration, governing-law, venue, indemnity, or aggressive liability language before the company and jurisdiction are verified.

### Privacy

Document the actual preview data inventory:

- cookie preference in local storage;
- cart state in application memory;
- product/category API requests;
- possible infrastructure logs after hosting;
- data entered into demo forms is not transmitted or stored by the application.

Add sections for purposes, sharing/sale status, retention, security limits, children, browser signals, state privacy rights, policy changes, and production contact. Make clear that analytics and advertising profiles are inactive.

## Truthfulness Corrections

### Cookie Banner

Remove `Accept optional cookies` because optional analytics are not active. Store only `necessary` and present one action: `Save necessary-only setting`. Rename the Footer control to `Cookie information`.

### Reviews

Replace `Verified purchase` with `Verified on source marketplace` on the homepage and product pages.

Add a visible link from the homepage review section and product review section to `/review-policy`.

The review policy must disclose:

- current public review summaries originate from traceable external marketplace reviews;
- verification refers to the source marketplace, not an Organize Home order;
- the homepage contains a selected promotional subset, not all reviews;
- summaries preserve the source meaning and are not AI-generated testimonials;
- no incentives were provided by Organize Home;
- source URLs and capture records remain in the internal audit manifest;
- future first-party review collection requires a separate moderation and disclosure policy.

## Visual Design

Use the existing `LegalPage`, typography, colors, cards, Lucide icons, spacing, focus styles, and Footer grid. No new visual system or imagery is required.

New policy pages use:

- the existing legal-page shell for text-heavy pages;
- concise plain-language introductions;
- linked cross-references;
- launch-blocker callouts using the existing surface and border tokens.

## SEO and Public Routes

- Add metadata and canonical URLs for all five new pages.
- Add the five pages to `sitemap.ts`.
- Keep policy pages indexable in development output.
- Do not change API exposure or expose the internal source manifest.

## Testing

Automated contracts must prove:

- all nine policy routes export metadata;
- Footer includes the five Help and five Legal destinations;
- sitemap includes all new routes;
- Cookie Banner has no optional-cookie acceptance action and persists only `necessary`;
- public UI no longer uses the ambiguous `Verified purchase` label;
- review transparency copy distinguishes source-marketplace verification;
- Privacy includes data inventory, sharing, retention, minors, browser signals, and rights;
- Terms includes orders, cancellations, third parties, warranty boundary, and non-waivable rights;
- no fabricated company contact, carrier, payment provider, jurisdiction, or fixed operational SLA appears.

Browser acceptance covers `/shipping`, `/order-issues`, `/warranty`, `/review-policy`, `/accessibility`, the revised Cookie Banner, Footer links, review labeling, 375px and 1440px overflow, keyboard focus, and console errors.

## Launch Blockers

The following remain deliberately unresolved and visible as pre-launch blockers:

- legal company name and address;
- verified support email and telephone;
- shipping destinations, carriers, costs, processing time, and delivery estimates;
- return-shipping responsibility, exclusions, and fees;
- order-change and cancellation cutoff;
- payment provider and refund-processing target;
- written warranty provider and coverage;
- governing law and dispute terms;
- production privacy contact, processors, retention schedule, and state-rights workflow.

