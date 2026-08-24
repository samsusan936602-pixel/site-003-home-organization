# Footer Payment Marks Design

## Goal

Improve the footer payment row so the six supported payment methods are easier to recognize, visually balanced, and consistent with Organize Home's warm editorial design system.

## Scope

Only the payment-method group in `components/layout/Footer.tsx` changes. Footer navigation, newsletter, legal copy, routes, payment functionality, and the supported six-method list remain unchanged.

## Visual Direction

- Replace the current hand-drawn approximations with recognizable marks from a maintained brand icon library.
- Keep Visa, Mastercard, American Express, Discover, PayPal, and Apple Pay.
- Place every mark inside the same warm-white tile so Apple Pay no longer appears as an isolated black badge.
- Use a nominal tile size of 52 by 34 pixels, a subtle light border, 6-pixel corner radius, and enough internal padding for the mark to breathe.
- Remove group-level opacity. Apply optical sizing per mark so wordmarks and symbol marks have comparable visual weight.
- Add a muted `Accepted payment methods` label associated with the icon list.
- Right-align the group on desktop. Let the label and tiles wrap naturally without horizontal overflow on small screens.

## Structure And Accessibility

- Render the methods as a semantic list.
- Each tile has an accessible payment-method name; decorative icon paths remain hidden from assistive technology.
- The group label remains available to screen readers and visible users.
- The marks are informational rather than interactive, so they do not receive tab stops or hover behavior.

## Implementation Boundary

- Prefer a maintained icon package that contains all six brand marks.
- Do not introduce handcrafted replacement SVGs, raster screenshots, emoji, or CSS-drawn logos.
- Do not imply that payment processing is active; this remains a display of intended accepted methods pending deployment configuration.

## Verification

- Automated contract verifies exactly six named methods and their accessible labels.
- TypeScript, lint, foundation tests, and production build pass.
- Browser screenshots compare the old and new footer at desktop and mobile widths.
- The final row has no page-level horizontal overflow, clipped marks, uneven tile heights, or low-opacity logos.

## Out Of Scope

- Checkout provider integration.
- Changing the supported payment-method list.
- Redesigning other Footer sections.
- Deployment or payment credential configuration.
