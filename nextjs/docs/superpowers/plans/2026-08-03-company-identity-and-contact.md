# Company Identity and Contact Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publish RAMIREZ TRADE LLC's approved business identity and support contact throughout the Organize Home storefront without exposing personal, tax, or credit data.

**Architecture:** Add one `company` object to `siteConfig` and make SEO, Footer, Contact, and policy pages consume it. Add contract tests before each production change, including a runtime-source scan that rejects sensitive personal-data field names.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Node test runner, Tailwind CSS v4, Playwright CLI.

---

## File Map

- Modify `config/site.ts`: authoritative public company identity, address, support email, domain, and Contact Footer link.
- Modify `lib/seo.ts`: use the shared site URL instead of a second fallback.
- Modify `components/layout/Footer.tsx`: operator identity, semantic address, support link, and legal copyright.
- Create `app/contact/page.tsx`: public support and mailing-address page.
- Modify `app/sitemap.ts`: include `/contact`.
- Modify `app/terms/page.tsx`: identify the legal operator and contact route.
- Modify `app/privacy/page.tsx`: publish privacy contact and mailing address.
- Modify `app/returns/page.tsx`: publish the support channel without treating the mailing address as a return address.
- Modify `app/refund/page.tsx`: publish the support channel.
- Modify `app/shipping/page.tsx`: publish the support channel for delivery questions.
- Modify `app/order-issues/page.tsx`: publish the support channel for damaged, missing, or incorrect orders.
- Modify `app/warranty/page.tsx`: publish the support channel without creating a commercial warranty.
- Modify `app/accessibility/page.tsx`: publish accessibility feedback contact details.
- Modify `components/pages/LegalPage.tsx`: update the shared policy review date.
- Modify `tests/foundation.test.mjs`: company configuration, Footer, and sensitive-field contracts.
- Modify `tests/pages.contract.test.mjs`: Contact, policies, sitemap, and production-domain contracts.
- Modify `D:/site-factory/HANDOVER-S003.md`: record the verified public identity and validation evidence.

No Git commit steps are included because this workspace is not a Git repository. Do not initialize Git.

### Task 1: Add the shared company identity and production URL

**Files:**
- Modify: `tests/foundation.test.mjs`
- Modify: `config/site.ts`
- Modify: `lib/seo.ts`

- [ ] **Step 1: Write the failing company configuration test**

Append this test to `tests/foundation.test.mjs`:

```js
test('public company identity has one safe configuration source', async () => {
  const [site, seo] = await Promise.all([read('config/site.ts'), read('lib/seo.ts')]);
  for (const token of [
    "legalName: 'RAMIREZ TRADE LLC'",
    "supportEmail: 'support@ramireztrade.com'",
    "formattedAddress: '5701 Truxtun Ave, Suite 200, Bakersfield, CA 93309, United States'",
    "productionUrl: 'https://ramireztrade.com'",
  ]) assert.ok(site.includes(token), `company configuration missing ${token}`);
  assert.ok(site.includes("process.env.NEXT_PUBLIC_SITE_URL ?? productionUrl"));
  assert.ok(seo.includes("import { siteConfig } from '@/config/site'"));
  assert.ok(seo.includes('export const siteUrl = siteConfig.url'));
  assert.ok(!seo.includes('http://localhost:3003'));
});
```

- [ ] **Step 2: Run the test and verify RED**

Run:

```powershell
npm run test:foundation
```

Expected: FAIL with `company configuration missing legalName`.

- [ ] **Step 3: Add the minimal shared configuration**

Add above `siteConfig` in `config/site.ts`:

```ts
const productionUrl = 'https://ramireztrade.com';
```

Add inside `siteConfig`:

```ts
company: {
  legalName: 'RAMIREZ TRADE LLC',
  supportEmail: 'support@ramireztrade.com',
  formattedAddress: '5701 Truxtun Ave, Suite 200, Bakersfield, CA 93309, United States',
  addressLines: ['5701 Truxtun Ave, Suite 200', 'Bakersfield, CA 93309', 'United States'],
  productionUrl,
},
url: process.env.NEXT_PUBLIC_SITE_URL ?? productionUrl,
```

Remove the old localhost `url` property. In `lib/seo.ts`, replace the duplicate fallback with:

```ts
import { siteConfig } from '@/config/site';

export const siteUrl = siteConfig.url;
```

- [ ] **Step 4: Run the test and verify GREEN**

Run `npm run test:foundation`.

Expected: the new company configuration test passes and the existing Foundation tests remain green.

### Task 2: Add Footer identity and Contact navigation

**Files:**
- Modify: `tests/foundation.test.mjs`
- Modify: `config/site.ts`
- Modify: `components/layout/Footer.tsx`

- [ ] **Step 1: Write the failing Footer test**

Extend the existing Footer contract with:

```js
for (const token of [
  'siteConfig.company.legalName',
  'siteConfig.company.addressLines',
  'siteConfig.company.supportEmail',
  'Operated by',
  '<address',
  'mailto:',
]) assert.ok(footer.includes(token), `footer company identity missing ${token}`);
assert.ok(site.includes("{ label: 'Contact', href: '/contact' }"));
```

- [ ] **Step 2: Run the test and verify RED**

Run `npm run test:foundation`.

Expected: FAIL with `footer company identity missing siteConfig.company.legalName`.

- [ ] **Step 3: Implement the Footer identity**

Add Contact to `siteConfig.footer.help`:

```ts
{ label: 'Contact', href: '/contact' },
```

Replace the Footer's lower brand block with markup that keeps Organize Home visible and consumes the configuration:

```tsx
<div className="max-w-md text-xs leading-5 text-paper/55">
  <Link href="/" className="font-display text-lg font-semibold text-paper">Organize Home</Link>
  <p className="mt-2">Operated by {siteConfig.company.legalName}</p>
  <address className="mt-1 not-italic">
    {siteConfig.company.addressLines.map((line) => <span key={line} className="block">{line}</span>)}
  </address>
  <a href={`mailto:${siteConfig.company.supportEmail}`} className="link-underline mt-2 inline-block text-paper/75 hover:text-white">
    {siteConfig.company.supportEmail}
  </a>
  <p className="mt-2">© {new Date().getFullYear()} {siteConfig.company.legalName}. All rights reserved.</p>
</div>
```

Keep the payment-mark block unchanged.

- [ ] **Step 4: Run the test and verify GREEN**

Run `npm run test:foundation`.

Expected: PASS.

### Task 3: Add the Contact route and SEO discovery

**Files:**
- Modify: `tests/pages.contract.test.mjs`
- Create: `app/contact/page.tsx`
- Modify: `app/sitemap.ts`

- [ ] **Step 1: Write the failing Contact route contract**

Add `contact` to the expected metadata routes and append:

```js
test('contact page publishes the verified business channel without inventing services', async () => {
  const [contact, sitemap] = await Promise.all([read('app/contact/page.tsx'), read('app/sitemap.ts')]);
  for (const token of [
    'siteConfig.company.legalName',
    'siteConfig.company.addressLines',
    'siteConfig.company.supportEmail',
    'mailto:',
    'Do not mail returns',
    'No real orders, payments, accounts, or newsletter delivery',
  ]) assert.ok(contact.includes(token), `contact page missing ${token}`);
  assert.ok(sitemap.includes("'/contact'"));
  assert.ok(!/phone|tel:|24\/7|guaranteed response/i.test(contact));
});
```

Update the SEO assertion from localhost to:

```js
assert.ok(seo.includes('siteConfig.url'));
```

- [ ] **Step 2: Run the test and verify RED**

Run `npm run test:pages`.

Expected: FAIL because `app/contact/page.tsx` does not exist.

- [ ] **Step 3: Create the Contact page**

Create `app/contact/page.tsx` using the existing `LegalPage` pattern:

```tsx
import type { Metadata } from 'next';
import { LegalPage } from '@/components/pages/LegalPage';
import { siteConfig } from '@/config/site';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata(
  'Contact',
  `Contact ${siteConfig.name}, operated by ${siteConfig.company.legalName}.`,
  '/contact',
);

export default function ContactPage() {
  return (
    <LegalPage eyebrow="Support" title="Contact Organize Home" intro="Email is the current public support channel for this storefront.">
      <section>
        <h2>Email support</h2>
        <p><a href={`mailto:${siteConfig.company.supportEmail}`}>{siteConfig.company.supportEmail}</a></p>
      </section>
      <section>
        <h2>Business mailing address</h2>
        <address className="not-italic">{siteConfig.company.addressLines.map((line) => <span key={line} className="block">{line}</span>)}</address>
      </section>
      <section>
        <h2>Returns require instructions</h2>
        <p>Do not mail returns to the business mailing address unless support has provided written return instructions and confirmed the correct destination.</p>
      </section>
      <section>
        <h2>Storefront status</h2>
        <p>No real orders, payments, accounts, or newsletter delivery are active in this development storefront.</p>
      </section>
    </LegalPage>
  );
}
```

Add `'/contact'` to the static paths in `app/sitemap.ts`.

- [ ] **Step 4: Run the test and verify GREEN**

Run `npm run test:pages`.

Expected: PASS.

### Task 4: Integrate the legal operator and support contact into policies

**Files:**
- Modify: `tests/pages.contract.test.mjs`
- Modify: `app/terms/page.tsx`
- Modify: `app/privacy/page.tsx`
- Modify: `app/returns/page.tsx`
- Modify: `app/refund/page.tsx`
- Modify: `app/shipping/page.tsx`
- Modify: `app/order-issues/page.tsx`
- Modify: `app/warranty/page.tsx`
- Modify: `app/accessibility/page.tsx`
- Modify: `components/pages/LegalPage.tsx`

- [ ] **Step 1: Write the failing policy contact contract**

In the policy test, assert each operational page imports `siteConfig`, renders a `mailto:` link, and uses `siteConfig.company.supportEmail`. Assert Terms and Privacy additionally use `legalName` and `addressLines`:

```js
for (const [name, source] of Object.entries({ returns, refund, shipping, orderIssues, warranty, accessibility })) {
  assert.ok(source.includes('siteConfig.company.supportEmail'), `${name} missing shared support email`);
  assert.ok(source.includes('mailto:'), `${name} missing email link`);
}
for (const [name, source] of Object.entries({ terms, privacy })) {
  for (const token of ['siteConfig.company.legalName', 'siteConfig.company.supportEmail', 'siteConfig.company.addressLines']) {
    assert.ok(source.includes(token), `${name} missing ${token}`);
  }
}
assert.ok(legal.includes('Last reviewed August 3, 2026'));
```

- [ ] **Step 2: Run the test and verify RED**

Run `npm run test:pages`.

Expected: FAIL with `returns missing shared support email`.

- [ ] **Step 3: Add shared contact references to policy pages**

Import `siteConfig` in every modified page. Add these exact sections or paragraphs:

`app/terms/page.tsx`, immediately after the eligibility section:

```tsx
<section>
  <h2>Website operator and contact</h2>
  <p>This website is operated by {siteConfig.company.legalName}. Support questions may be sent to <a href={`mailto:${siteConfig.company.supportEmail}`}>{siteConfig.company.supportEmail}</a>.</p>
  <address className="not-italic">{siteConfig.company.addressLines.map((line) => <span key={line} className="block">{line}</span>)}</address>
</section>
```

`app/privacy/page.tsx`, replace the final contact placeholder:

```tsx
<section>
  <h2>Policy changes and contact</h2>
  <p>This website is operated by {siteConfig.company.legalName}. Privacy and support requests may be sent to <a href={`mailto:${siteConfig.company.supportEmail}`}>{siteConfig.company.supportEmail}</a>.</p>
  <address className="not-italic">{siteConfig.company.addressLines.map((line) => <span key={line} className="block">{line}</span>)}</address>
  <p>Material changes will be dated and described on this page.</p>
</section>
```

`app/returns/page.tsx`, replace the support-channel placeholder in the first step with `Email support to begin the request`, then add:

```tsx
<p className="mt-7 text-sm text-muted">Start a request at <a className="link-underline text-primary" href={`mailto:${siteConfig.company.supportEmail}`}>{siteConfig.company.supportEmail}</a>. Do not mail a return to the published business address unless support confirms the correct return destination in writing.</p>
```

`app/refund/page.tsx`, add before the closing `LegalPage` tag:

```tsx
<section>
  <h2>Refund support</h2>
  <p>Questions about an approved return or documented order problem may be sent to <a href={`mailto:${siteConfig.company.supportEmail}`}>{siteConfig.company.supportEmail}</a>.</p>
</section>
```

`app/shipping/page.tsx`, add before the closing `LegalPage` tag:

```tsx
<section>
  <h2>Shipping support</h2>
  <p>Questions about a future shipment may be sent to <a href={`mailto:${siteConfig.company.supportEmail}`}>{siteConfig.company.supportEmail}</a>. No delivery-time guarantee is created by this contact channel.</p>
</section>
```

`app/order-issues/page.tsx`, add before the closing `LegalPage` tag:

```tsx
<section>
  <h2>Report an order issue</h2>
  <p>Report a future damaged, missing, or incorrect order to <a href={`mailto:${siteConfig.company.supportEmail}`}>{siteConfig.company.supportEmail}</a>. Keep the item and packaging until written instructions are provided.</p>
</section>
```

`app/warranty/page.tsx`, add before the closing `LegalPage` tag while retaining the existing `No Organize Home written commercial warranty is active` section:

```tsx
<section>
  <h2>Warranty questions</h2>
  <p>Product-specific warranty questions may be sent to <a href={`mailto:${siteConfig.company.supportEmail}`}>{siteConfig.company.supportEmail}</a>. Contacting support does not create coverage or alter manufacturer terms.</p>
</section>
```

`app/accessibility/page.tsx`, replace the Feedback channel placeholder:

```tsx
<section>
  <h2>Feedback channel</h2>
  <p>Accessibility feedback may be sent to <a href={`mailto:${siteConfig.company.supportEmail}`}>{siteConfig.company.supportEmail}</a>.</p>
  <address className="not-italic">{siteConfig.company.addressLines.map((line) => <span key={line} className="block">{line}</span>)}</address>
</section>
```

Replace the shared LegalPage date with:

```tsx
Last reviewed August 3, 2026 · Development policy pending pre-launch legal and operational review
```

- [ ] **Step 4: Run the test and verify GREEN**

Run `npm run test:pages`.

Expected: PASS with the existing seven-day, review-transparency, and development-boundary contracts unchanged.

### Task 5: Add a sensitive-data regression guard

**Files:**
- Modify: `tests/foundation.test.mjs`

- [ ] **Step 1: Write the source-scan test**

Add a recursive runtime-source scan limited to `app`, `components`, `config`, and `lib`, excluding product-data modules and generated output. Reject field/property patterns without embedding any supplied private value:

```js
import { readdir } from 'node:fs/promises';

async function sourceFiles(directory) {
  const entries = await readdir(new URL(directory, root), { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const path = `${directory}${entry.name}`;
    return entry.isDirectory() ? sourceFiles(`${path}/`) : /\.(?:ts|tsx|js|mjs)$/.test(entry.name) ? [path] : [];
  }));
  return nested.flat();
}

test('runtime source excludes private identity and credit fields', async () => {
  const files = (await Promise.all(['app/', 'components/', 'config/', 'lib/'].map(sourceFiles))).flat()
    .filter((path) => !path.startsWith('lib/data/'));
  const combined = (await Promise.all(files.map(read))).join('\n');
  for (const pattern of [/\bssn\b/i, /dateOfBirth/i, /creditScore/i, /personalAddress/i, /socialSecurity/i]) {
    assert.ok(!pattern.test(combined), `runtime source contains forbidden private-data field ${pattern}`);
  }
});
```

- [ ] **Step 2: Verify the guard passes against the safe implementation**

Run `npm run test:foundation`.

Expected: PASS. This is a regression guard for prohibited data fields; the earlier company-config test supplied the RED step for the public-data feature.

### Task 6: Run complete automated verification

**Files:**
- No production changes.

- [ ] **Step 1: Run all test groups**

```powershell
node --test tests/catalog.test.mjs
npm run test:api
npm run test:foundation
npm run test:pages
```

Expected: Catalog 22, API 13, Foundation at least 6, page/content 12 plus Shop behavior 8, with zero failures.

- [ ] **Step 2: Run static and dependency checks**

```powershell
npm run lint
npm run typecheck
npm audit --omit=dev
```

Expected: exit code 0 and zero production vulnerabilities.

- [ ] **Step 3: Build the production application**

```powershell
npm run build
```

Expected: successful Next.js production build with `/contact` listed and one more generated static page than the previous 144-page baseline.

### Task 7: Browser acceptance and handover

**Files:**
- Modify: `D:/site-factory/HANDOVER-S003.md`
- Create screenshots under: `output/playwright/company-identity/`

- [ ] **Step 1: Start the verified production build**

Run `npm run start -- -p 3003` in a hidden process and verify `http://127.0.0.1:3003/contact` returns HTTP 200 with localhost excluded from any proxy.

- [ ] **Step 2: Verify desktop and mobile layouts**

Using the previously authorized Playwright browser session, inspect `/contact`, Footer, `/terms`, and `/privacy` at 1440×1000 and 375×812. Verify:

- The operator, address, and email are readable.
- The email anchor uses `mailto:support@ramireztrade.com`.
- Contact appears in Footer Help.
- No return-address implication is present.
- `document.documentElement.scrollWidth <= innerWidth`.
- Browser console has zero errors and warnings.

- [ ] **Step 3: Capture and inspect final evidence**

Save and visually inspect:

```text
output/playwright/company-identity/01-contact-desktop.png
output/playwright/company-identity/02-footer-desktop.png
output/playwright/company-identity/03-contact-mobile.png
output/playwright/company-identity/04-footer-mobile.png
```

Reject and recapture any screenshot with overlays, clipped text, stale content, or loading artifacts.

- [ ] **Step 4: Update the handover**

Append a dated section recording the public operator, business address, support email, production domain, `/contact`, test/build counts, screenshots, and the explicit exclusion of personal identity, tax, and credit data. Do not copy any prohibited private value into the handover.

- [ ] **Step 5: Confirm repository state**

Run `git rev-parse --is-inside-work-tree`. Expected: `NO_GIT_REPOSITORY`. Do not initialize Git or attempt a commit.
