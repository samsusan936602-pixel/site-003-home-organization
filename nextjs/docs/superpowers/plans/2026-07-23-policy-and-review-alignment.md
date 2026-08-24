# Policy Consistency and Review Alignment Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Change the development return-request window to seven calendar days, remove unsupported live-service claims, align homepage review-card footers, and verify the Footer and policy experience.

**Architecture:** Keep commercial facts in `config/site.ts`, derive visible return-window copy from that shared value, and leave source catalog snapshots unchanged. Update the existing homepage, legal pages, Footer, CookieBanner, and product-detail trust signals in place; protect the behavior with source-contract tests and browser evidence.

**Tech Stack:** Next.js 15.5, React 19, TypeScript, Tailwind CSS v4, Node test runner, Vitest, Playwright CLI.

---

### Task 1: Add failing policy and review-alignment contracts

**Files:**
- Modify: `tests/pages.contract.test.mjs`
- Modify: `tests/foundation.test.mjs`
- Test: `tests/pages.contract.test.mjs`
- Test: `tests/foundation.test.mjs`

- [ ] **Step 1: Update the policy-page contract**

Replace the policy-copy assertion that bans `7-day` with assertions that require the shared seven-day policy and reject public 30-day return promises:

```js
test('policy copy stays truthful and uses the shared seven-day return window', async () => {
  const [site, home, returns, refund, terms, privacy, legal] = await Promise.all([
    read('config/site.ts'),
    read('app/page.tsx'),
    read('app/returns/page.tsx'),
    read('app/refund/page.tsx'),
    read('app/terms/page.tsx'),
    read('app/privacy/page.tsx'),
    read('components/pages/LegalPage.tsx'),
  ]);
  const combined = [home, returns, refund, terms, privacy, legal].join('\n');
  assert.ok(site.includes('returnsWindowDays: 7'));
  assert.ok(home.includes('siteConfig.shipping.returnsWindowDays'));
  assert.ok(returns.includes('siteConfig.shipping.returnsWindowDays'));
  assert.ok(combined.includes('7-day'));
  assert.ok(!/30-day returns|30 days from delivery|within 30 days of delivery/i.test(combined));
  assert.ok(!/@organizehome\.com|Stripe|USPS|UPS|FedEx|Based in the United States/i.test(combined));
});
```

- [ ] **Step 2: Add the review alignment contract**

Inside the homepage contract, require these exact layout tokens:

```js
for (const token of [
  'className="card-brand flex h-full flex-col p-6"',
  'data-review-footer',
  'className="mt-auto border-t border-border pt-4"',
]) assert.ok(home.includes(token), `review alignment missing ${token}`);
```

- [ ] **Step 3: Update the Footer and Cookie contracts**

Add:

```js
assert.ok(footer.includes('Planned payment methods'));
assert.ok(!footer.includes('Accepted payment methods'));
assert.ok(cookie.includes('Optional analytics are not active in this preview'));
```

- [ ] **Step 4: Run focused tests and confirm failure**

Run:

```powershell
npm run test:pages
npm run test:foundation
```

Expected: FAIL because the current site still uses 30 days, live-service copy, and non-aligned review cards.

### Task 2: Implement the shared seven-day policy and review alignment

**Files:**
- Modify: `config/site.ts`
- Modify: `app/page.tsx`
- Modify: `app/returns/page.tsx`
- Test: `tests/pages.contract.test.mjs`

- [ ] **Step 1: Change the shared policy value**

In `config/site.ts`, set:

```ts
returnsWindowDays: 7,
secureCheckout: false,
```

- [ ] **Step 2: Derive homepage trust copy from configuration**

Use:

```ts
{
  icon: ShieldCheck,
  title: 'Checkout preview',
  detail: 'Payment details are not collected.',
},
{
  icon: RotateCcw,
  title: `${siteConfig.shipping.returnsWindowDays}-day returns`,
  detail: 'Request window starts at delivery.',
},
```

- [ ] **Step 3: Align homepage review-card footers**

Render each review article as:

```tsx
<article key={review.id} className="card-brand flex h-full flex-col p-6">
  <div className="flex gap-1 text-warning" aria-label={`${review.rating} out of 5 stars`}>
    {Array.from({ length: review.rating }, (_, index) => <Star key={index} size={15} fill="currentColor" aria-hidden="true" />)}
  </div>
  <p className="mt-6 text-base leading-7">“{review.body}”</p>
  <div data-review-footer className="mt-auto border-t border-border pt-4">
    <p className="text-sm font-semibold">{review.author}</p>
    <p className="mt-1 text-xs text-muted">{review.location} · {review.verified ? 'Verified purchase' : 'Source review'}</p>
    <Link href={`/product/${product.id}`} className="mt-3 block text-xs font-medium text-primary hover:text-primary-hover">{product.title}</Link>
  </div>
</article>
```

- [ ] **Step 4: Update Returns metadata and visible copy**

Import `siteConfig`, define:

```ts
const returnWindowDays = siteConfig.shipping.returnsWindowDays;
```

Use `${returnWindowDays}-day` in metadata and `7 calendar days after delivery` in customer-facing text. Explain that this is the request deadline, not automatic approval or a refund-processing promise.

- [ ] **Step 5: Run page tests**

Run:

```powershell
npm run test:pages
```

Expected: the seven-day and alignment assertions pass.

### Task 3: Correct Footer, cookie, product-detail, and legal-policy claims

**Files:**
- Modify: `components/layout/Footer.tsx`
- Modify: `components/layout/CookieBanner.tsx`
- Modify: `components/pages/ProductDetails.tsx`
- Modify: `components/pages/LegalPage.tsx`
- Modify: `app/refund/page.tsx`
- Modify: `app/terms/page.tsx`
- Modify: `app/privacy/page.tsx`
- Test: `tests/foundation.test.mjs`
- Test: `tests/pages.contract.test.mjs`

- [ ] **Step 1: Mark payment support as planned**

Change the visible Footer label and its ID relationship to display:

```tsx
Planned payment methods
```

Keep the same six icons and semantic list.

- [ ] **Step 2: Make cookie behavior truthful**

Replace the CookieBanner paragraph with:

```tsx
This preview stores your choice in local browser storage. Optional analytics are not active in this preview; if they are connected before launch, this saved choice will control them.
```

- [ ] **Step 3: Replace product-level source-retailer policy claims**

Import `siteConfig` into `ProductDetails.tsx` and show:

```ts
`${siteConfig.shipping.returnsWindowDays}-day return request window`
```

Replace `Secure checkout interface` with:

```text
Demo checkout; payment details are not collected
```

Do not alter source snapshot fields in the 120-product catalog.

- [ ] **Step 4: Clarify policy-page boundaries**

Update `LegalPage` to:

```tsx
Last reviewed July 23, 2026 · Development policy pending pre-launch legal and operational review
```

Update Refund, Terms, and Privacy copy so:

- Refund distinguishes return approval from payment processing.
- Terms links to the seven-day request policy and keeps shipping timing pending.
- Privacy says optional analytics are not active and identifies local preference storage.
- No page invents a company address, telephone number, email, carrier, payment processor, restocking fee, return-shipping responsibility, or refund posting target.

- [ ] **Step 5: Run focused tests**

Run:

```powershell
npm run test:foundation
npm run test:pages
```

Expected: both commands exit 0.

### Task 4: Complete engineering and browser acceptance

**Files:**
- Create: `output/playwright/policy-audit/01-home-trust.png`
- Create: `output/playwright/policy-audit/02-home-reviews-desktop.png`
- Create: `output/playwright/policy-audit/03-home-reviews-mobile.png`
- Create: `output/playwright/policy-audit/04-footer-desktop.png`
- Create: `output/playwright/policy-audit/05-returns.png`
- Create: `output/playwright/policy-audit/06-refund.png`
- Create: `output/playwright/policy-audit/07-terms.png`
- Create: `output/playwright/policy-audit/08-privacy.png`
- Modify: `D:/site-factory/HANDOVER-S003.md`
- Modify: `D:/site-factory/ERROR-LOG.md`

- [ ] **Step 1: Run the complete static gate**

Run:

```powershell
node --test tests/catalog.test.mjs
npm run test:api
npm run test:foundation
npm run test:pages
npm run lint
npm run typecheck
npm run build
npm audit --audit-level=moderate
```

Expected: 57 tests pass, build generates 139 pages, and audit reports 0 vulnerabilities.

- [ ] **Step 2: Start the production server**

Run:

```powershell
npm run start -- -p 3003
```

Use `NO_PROXY=localhost,127.0.0.1` for browser commands in this environment.

- [ ] **Step 3: Capture the accepted flow**

Using the user-authorized Playwright browser, capture the homepage Trust Bar, reviews at 1440px and 375px, Footer, Returns, Refund, Terms, and Privacy. Before each capture, use a fresh snapshot and inspect the saved PNG.

- [ ] **Step 4: Verify runtime quality**

At 375px and 1440px, evaluate:

```js
({
  viewport: document.documentElement.clientWidth,
  scrollWidth: document.documentElement.scrollWidth,
})
```

Expected: equal widths, no horizontal overflow, and browser console reports 0 errors / 0 warnings.

- [ ] **Step 5: Record the audit**

Update `HANDOVER-S003.md` with the seven-day policy, review alignment, screenshot paths, and verification results. Add an `ERROR-LOG.md` lesson covering policy drift and unsupported live-service claims.

> No commit step is included because this project is intentionally not a Git repository. Do not initialize Git.
