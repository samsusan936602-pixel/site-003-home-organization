# Company Identity and Contact Integration Design

**Date:** August 3, 2026  
**Status:** Approved design, pending implementation plan  
**Project:** Site-003 Organize Home

## Objective

Keep **Organize Home** as the customer-facing storefront brand while identifying **RAMIREZ TRADE LLC** as the legal operator. Publish one verified business mailing address, one support email address, and the production domain consistently across the storefront, policy pages, metadata, and sitemap.

## Approved Public Information

- Storefront brand: `Organize Home`
- Legal operator: `RAMIREZ TRADE LLC`
- Business mailing address: `5701 Truxtun Ave, Suite 200, Bakersfield, CA 93309, United States`
- Support email: `support@ramireztrade.com`
- Production domain: `https://ramireztrade.com`

The business address may be formatted across multiple lines for readability but must retain the same underlying content.

## Information That Must Not Be Published

The following information is explicitly out of scope and must not be copied into source files, rendered pages, tests, fixtures, screenshots, logs, metadata, or handover documents:

- Any Social Security number
- Any date of birth
- Any consumer credit score
- Any personal residential address
- The owner or member's personal identity details
- The EIN, unless a later legal or tax review explicitly requires public display

This exclusion applies even if the information was supplied in the conversation. Only the approved public business information above may enter the repository.

## Architecture

### Single source of truth

Extend `config/site.ts` with a typed `company` object containing the legal operator, business mailing address, support email, and production domain. Components and pages must reference this object instead of duplicating strings.

`siteConfig.url` will continue to respect `NEXT_PUBLIC_SITE_URL`. Its fallback changes from local development to `https://ramireztrade.com`, so production canonical and Open Graph URLs are correct even when the environment variable is absent. Local navigation remains relative and continues to work on port 3003.

### Footer

The Footer will retain the Organize Home brand and existing five navigation columns. Its lower identity area will add:

- `Operated by RAMIREZ TRADE LLC`
- The business mailing address using semantic `<address>` markup
- A clickable `mailto:support@ramireztrade.com` support link
- Copyright ownership attributed to RAMIREZ TRADE LLC while preserving Organize Home as the visible brand

Payment marks and newsletter preview behavior remain unchanged.

### Contact page

Add `/contact` as a static route with:

- Support email and business mailing address
- Clear statement that email is the support channel
- A reminder not to mail returns without return instructions
- Current preview boundary: no real orders, payments, accounts, or newsletter delivery
- Metadata, canonical URL, and sitemap entry

No contact form, phone number, live chat, response-time guarantee, or map will be invented.

### Policy integration

Update these pages to consume the shared company configuration:

- `/terms`: identify RAMIREZ TRADE LLC as the website operator and include the support contact.
- `/privacy`: replace the missing-contact placeholder with the privacy/support email and mailing address; retain the current development data-flow disclosures.
- `/returns`, `/refund`, `/shipping`, `/order-issues`, `/warranty`: direct requests to the support email while preserving the seven-day return-request window and the instruction not to mail items without authorization.
- `/accessibility`: replace the missing-contact placeholder with the support email and mailing address.

The legal copy must continue to distinguish a development preview from a live commerce service. Adding company identity does not activate checkout, payments, accounts, fulfillment promises, warranties, or newsletter storage.

### Navigation and SEO

- Add `Contact` to the Footer Help links.
- Add `/contact` to `app/sitemap.ts`.
- Use the production domain for canonical and Open Graph URL generation through the existing SEO helper.
- Keep the public brand name in titles and visible navigation; do not rebrand the site to the legal entity name.

## Accessibility and Content Rules

- Email addresses must be real links with descriptive visible text.
- The mailing address must use semantic address markup and remain readable at mobile widths.
- The legal operator relationship must be stated in plain language.
- Do not claim 24/7 support, guaranteed response times, a telephone channel, or a return facility at the business mailing address.
- The Contact page and Footer must clarify that returns require instructions.

## Testing Strategy

Tests will be written before production changes and must initially fail because the company configuration and Contact route do not yet exist.

Automated contracts will verify:

- The shared company configuration contains the approved operator, address, support email, and production domain.
- Footer identity and support links consume the configuration.
- `/contact` exists with metadata and a no-unapproved-returns warning.
- Terms, Privacy, Accessibility, and order-policy pages reference the shared support details.
- Sitemap includes `/contact`.
- The production URL fallback is `https://ramireztrade.com`.
- No forbidden sensitive-data field names or values are introduced into application, configuration, test, or documentation files.

After the tests pass, run the complete catalog, API, foundation, page, and shop suites, followed by lint, TypeScript checking, dependency audit, and the production build. Browser acceptance will cover Footer and Contact at 375px and 1440px, clickable email behavior, page overflow, and browser console output.

## Error Handling and Future Changes

- If `NEXT_PUBLIC_SITE_URL` is configured, it overrides the production fallback.
- Mail links degrade to the visitor's configured email client; no server-side email submission is introduced.
- A future change to the legal entity, address, email, or domain must be made in the shared configuration and validated by the contract tests.
- Phone, tax registration display, return warehouse details, and additional privacy contacts require separate verified inputs and policy review.

## Acceptance Criteria

1. Organize Home remains the storefront brand.
2. RAMIREZ TRADE LLC is visibly identified as the operator in Footer, Contact, Terms, and Privacy.
3. The approved business address and support email appear consistently where operationally relevant.
4. The domain fallback and SEO URLs use `https://ramireztrade.com`.
5. `/contact` is discoverable from the Footer and sitemap.
6. No supplied personal identity, tax, or credit data is present in the repository.
7. All automated checks and the production build pass.
8. Desktop and mobile browser acceptance shows no overflow, visual collision, or console error.
