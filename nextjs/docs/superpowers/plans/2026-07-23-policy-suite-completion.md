# Organize Home Policy Suite Completion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a truthful, complete development-policy suite and remove misleading Cookie and review labels.

**Architecture:** Continue using the existing App Router, `LegalPage`, `siteConfig`, Footer data, and contract-test style. Five new policy routes remain static server components; no auth, payment, analytics, customer database, or internal source-manifest API is added.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide React, Node test runner, Vitest.

---

### Task 1: Lock the public policy contract

**Files:**
- Modify: `tests/pages.contract.test.mjs`
- Modify: `tests/foundation.test.mjs`

- [ ] **Step 1: Add route and content assertions**

Extend the expected route list with `shipping`, `order-issues`, `warranty`, `review-policy`, and `accessibility`. Assert the sitemap and Footer expose the same destinations.

- [ ] **Step 2: Add truthfulness assertions**

Assert that:

```js
assert.ok(!cookie.includes('Accept optional cookies'));
assert.ok(cookie.includes('Save necessary-only setting'));
assert.ok(!combined.includes('Verified purchase'));
assert.ok(combined.includes('Verified on source marketplace'));
```

Also require the Privacy, Terms, Warranty, and Review Policy topic headings defined by the approved design.

- [ ] **Step 3: Run focused tests and verify RED**

Run:

```powershell
npm run test:foundation
npm run test:pages
```

Expected: failures for missing routes, Footer destinations, Cookie action, review label, and policy sections.

### Task 2: Add the five policy routes

**Files:**
- Create: `app/shipping/page.tsx`
- Create: `app/order-issues/page.tsx`
- Create: `app/warranty/page.tsx`
- Create: `app/review-policy/page.tsx`
- Create: `app/accessibility/page.tsx`

- [ ] **Step 1: Implement Shipping and Order Issues**

Use `LegalPage`, `pageMetadata`, and plain-language sections. Shipping covers processing, destinations, fees, tracking, address changes, delays, and taxes/duties as pending production decisions. Order Issues covers damage, incorrect/incomplete orders, loss, marked-delivered parcels, requested evidence, and the pending support channel without inventing an SLA.

- [ ] **Step 2: Implement Warranty**

State that no Organize Home written commercial warranty is active in the preview. Manufacturer coverage applies only where specific documentation confirms it, and statutory rights are not reduced.

- [ ] **Step 3: Implement Review Transparency**

State that current summaries come from traceable external marketplace reviews, `Verified on source marketplace` does not mean an Organize Home purchase, the homepage is a selected subset, no Organize Home incentive was offered, and source records remain internal.

- [ ] **Step 4: Implement Accessibility**

List current keyboard focus, semantic structure, reduced-motion support, responsive layouts, and alt text. Do not claim WCAG certification; identify the pending production feedback channel and ongoing testing.

- [ ] **Step 5: Run page tests**

Run:

```powershell
npm run test:pages
```

Expected: new-route assertions pass; Footer, Cookie, and review-label assertions remain red.

### Task 3: Expand the existing policies

**Files:**
- Modify: `app/returns/page.tsx`
- Modify: `app/refund/page.tsx`
- Modify: `app/terms/page.tsx`
- Modify: `app/privacy/page.tsx`

- [ ] **Step 1: Expand Returns and Refunds**

Add exchanges, unauthorized returns, order-issue routing, shipping/fee blockers, inspection, refund destination, merchant/provider separation, and no unsupported processing promise.

- [ ] **Step 2: Expand Terms**

Add eligibility, price/inventory corrections, orders/payments/taxes/cancellations, third-party links, IP, warranty boundary, non-waivable rights, changes, and the production-contact blocker.

- [ ] **Step 3: Expand Privacy**

Add an accurate preview data inventory, purposes, sharing/sale status, retention, security, children, browser signals, state-rights workflow, changes, and production contact.

- [ ] **Step 4: Run page tests**

Run:

```powershell
npm run test:pages
```

Expected: policy-content assertions pass.

### Task 4: Correct Cookie, reviews, Footer, and route configuration

**Files:**
- Modify: `components/layout/CookieBanner.tsx`
- Modify: `components/layout/Footer.tsx`
- Modify: `components/pages/ProductDetails.tsx`
- Modify: `app/page.tsx`
- Modify: `config/site.ts`
- Modify: `app/sitemap.ts`

- [ ] **Step 1: Correct Cookie behavior**

Change the preference function to accept only `necessary`, remove the optional-cookie action, add a Privacy link, and label the action `Save necessary-only setting`.

- [ ] **Step 2: Correct review labels**

Change public verified labels to `Verified on source marketplace`. Add `How review sourcing works` links to `/review-policy` on the homepage and product review section.

- [ ] **Step 3: Reorganize Footer and site configuration**

Add the approved Help and Legal links, rename the Cookie control to `Cookie information`, and add route entries under `siteConfig.legal`.

- [ ] **Step 4: Update sitemap**

Include all five new policy routes in `staticPaths`.

- [ ] **Step 5: Run focused tests and verify GREEN**

Run:

```powershell
npm run test:foundation
npm run test:pages
```

Expected: both suites pass.

### Task 5: Verify the full application and documentation

**Files:**
- Modify: `D:\site-factory\HANDOVER-S003.md`
- Modify: `D:\site-factory\ERROR-LOG.md`

- [ ] **Step 1: Run the full automated gate**

Run:

```powershell
node --test tests/catalog.test.mjs
npm run test:api
npm run test:foundation
npm run test:pages
npm run lint
npm run typecheck
npm audit --audit-level=moderate
npm run build
```

Expected: 57 or more tests pass, lint and typecheck exit zero, audit reports zero vulnerabilities, and 144 or more static pages generate.

- [ ] **Step 2: Run browser acceptance**

At 1440px and 375px, capture and inspect the five new pages, revised Cookie Banner, Footer, and review label. Confirm no horizontal overflow and zero console errors or warnings.

- [ ] **Step 3: Update handover and error log**

Record the added routes, truthful preview boundaries, test/build counts, screenshots, and remaining production-policy blockers.

- [ ] **Step 4: Git action**

Skip commit and worktree cleanup because this project is intentionally not a Git repository. Do not initialize Git.

