# Policy Consistency and Review Alignment Design

**Date:** 2026-07-23  
**Status:** Approved for direct implementation  
**Scope:** Site-003 homepage trust signals and reviews, Footer policy/payment copy, and policy pages

## Goal

Make the storefront’s visible policy claims internally consistent while changing the planned return-request window from 30 days to 7 calendar days after delivery. Align the homepage review cards without changing their source-backed content.

## Approved Policy Model

- The planned return-request window is **7 calendar days after delivery**.
- The 7-day period governs when a customer starts an eligible return request; it does not promise automatic approval or a seven-day refund.
- Returned items must remain unused and complete, with included parts and original packaging where practical.
- Return shipping responsibility, exclusions, restocking fees, support contact details, refund processing targets, carriers, and delivery regions remain explicit pre-launch blockers. The implementation must not invent them.
- The site remains a development storefront with no real payment, order, authentication, newsletter delivery, optional analytics, or customer-support integration.

## Policy Consistency Changes

1. Set `siteConfig.shipping.returnsWindowDays` to `7`.
2. Derive the homepage return signal and Returns page copy from the shared value.
3. Update Returns metadata and visible eligibility copy; remove all public 30-day return promises.
4. Keep Refund and Terms pages linked to the Returns page, and add concise wording that distinguishes:
   - return request window,
   - inspection/eligibility decision,
   - refund processing after approval.
5. Update the shared legal review date to July 23, 2026.
6. Replace unsupported live-service claims:
   - `Accepted payment methods` → `Planned payment methods`.
   - `Secure checkout` → an accurate checkout-preview signal that says payment details are not collected.
   - Cookie text must say the preview stores a local preference and that optional analytics are not active.
7. Product detail trust signals must show the Organize Home development policy rather than implying that a source retailer’s return policy governs a future Organize Home order.

## Footer Audit Boundary

The Footer keeps five columns and all current destinations:

- Help: Returns, Refunds, Shipping, Cart.
- Legal: Privacy, Terms, Cookie choices.

No address, phone number, support email, live newsletter promise, or live payment acceptance may be added until verified production details are supplied.

The payment-icon layout stays unchanged; only its status label changes to avoid implying payment processing is active.

## Review Card Alignment

Each homepage review card becomes a full-height flex column:

- rating stays at the top;
- review quotation occupies the flexible content region;
- the divider, author, location/verification status, and product link move into a `margin-top: auto` footer region;
- all three footer regions align across the desktop grid;
- source-backed review text, author, location, verification state, and product title remain unchanged.

On narrow screens, the cards stack naturally and keep consistent internal spacing.

## Testing and Acceptance

- Add policy contract tests requiring the 7-day shared value and forbidding public 30-day return copy.
- Add a homepage contract requiring full-height flex review cards and an auto-pushed review footer.
- Verify Footer policy routes remain complete.
- Run catalog, API, foundation, page, and shop behavior tests, lint, typecheck, production build, and npm audit.
- Render and inspect at minimum:
  - homepage Trust Bar,
  - homepage Reviews at desktop and mobile widths,
  - Footer at desktop and mobile widths,
  - Returns,
  - Refund,
  - Terms,
  - Privacy.
- Browser acceptance requires no horizontal overflow and no console errors or warnings.

## Compliance Limits

This is a content-consistency and truthfulness pass, not jurisdiction-specific legal advice. FTC consumer guidance says sellers should disclose whether returns are available, the return period, who pays return shipping, and any restocking fees. FTC rules also require sellers to have a reasonable basis for shipping promises and to handle delays and refunds under applicable requirements.

Authoritative references:

- https://consumer.ftc.gov/online-shopping
- https://www.ftc.gov/legal-library/browse/rules/mail-internet-or-telephone-order-merchandise-rule
- https://www.ftc.gov/business-guidance/resources/business-guide-ftcs-mail-internet-or-telephone-order-merchandise-rule

Production launch remains blocked on verified company/contact details, fulfillment rules, payment-provider behavior, shipping regions/timing, return shipping responsibility, exclusions, and a jurisdiction-appropriate legal review.
