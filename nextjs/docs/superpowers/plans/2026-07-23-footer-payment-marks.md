# Footer Payment Marks Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the undersized hand-drawn footer payment marks with six consistent, accessible brand-library icons in balanced warm-white tiles.

**Architecture:** Keep the change inside the existing Footer boundary. A typed `paymentMethods` configuration maps each payment name to one `react-icons/fa` brand glyph and its optical color/size class; the Footer renders the configuration as a labelled semantic list. The existing six-method contract stays unchanged.

**Tech Stack:** Next.js 15.5, React 19, TypeScript, Tailwind CSS v4, React Icons 5.7, Node test runner.

---

### Task 1: Replace the legacy payment-mark contract with a failing design contract

**Files:**
- Modify: `tests/foundation.test.mjs`
- Test: `tests/foundation.test.mjs`

- [ ] **Step 1: Replace the old handcrafted-SVG assertions**

Replace the payment assertions inside `header, footer, product card, cart and feedback components expose their behavior contracts` with:

```js
  const packageJson = JSON.parse(await read('package.json'));
  assert.equal(packageJson.dependencies['react-icons'], '5.7.0', 'footer payment marks should use the pinned brand icon library');

  for (const icon of ['FaCcVisa', 'FaCcMastercard', 'FaCcAmex', 'FaCcDiscover', 'FaCcPaypal', 'FaApplePay']) {
    assert.ok(footer.includes(icon), `footer missing brand icon ${icon}`);
  }
  for (const payment of ['Visa', 'Mastercard', 'American Express', 'Discover', 'PayPal', 'Apple Pay']) {
    assert.ok(footer.includes(`name: '${payment}'`), `footer missing ${payment}`);
  }
  for (const token of [
    "from 'react-icons/fa'", 'id="payment-methods-label"', 'aria-labelledby="payment-methods-label"',
    '<ul', 'data-payment-mark', 'h-[34px] w-[52px]', 'bg-[#fffdfc]', 'text-paper/50',
  ]) assert.ok(footer.includes(token), `footer payment group missing ${token}`);
  assert.ok(!footer.includes('function PaymentVisa'), 'footer should remove handcrafted payment SVG components');
  assert.ok(!footer.includes('<svg'), 'footer should not contain handcrafted SVG marks');
  assert.ok(!footer.includes('opacity-85'), 'brand marks should render at full opacity');
```

- [ ] **Step 2: Run the test and verify the new contract fails**

Run:

```powershell
npm run test:foundation
```

Expected: FAIL because `react-icons` is not installed and the legacy `PaymentVisa` implementation remains.

### Task 2: Implement the brand-library payment group

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `components/layout/Footer.tsx`
- Test: `tests/foundation.test.mjs`

- [ ] **Step 1: Install the pinned icon dependency**

Run:

```powershell
npm install react-icons@5.7.0 --save-exact
```

Expected: `package.json` contains `"react-icons": "5.7.0"` and npm completes without dependency errors.

- [ ] **Step 2: Replace the six handcrafted functions with a typed configuration**

Add these imports to `components/layout/Footer.tsx`:

```tsx
import type { IconType } from 'react-icons';
import {
  FaApplePay,
  FaCcAmex,
  FaCcDiscover,
  FaCcMastercard,
  FaCcPaypal,
  FaCcVisa,
} from 'react-icons/fa';
```

Remove `PaymentProps`, every `Payment*` function, and the old component array. Add:

```tsx
type PaymentMethod = {
  name: string;
  Icon: IconType;
  iconClassName: string;
};

const paymentMethods: PaymentMethod[] = [
  { name: 'Visa', Icon: FaCcVisa, iconClassName: 'h-6 w-9 text-[#1434CB]' },
  { name: 'Mastercard', Icon: FaCcMastercard, iconClassName: 'h-6 w-9 text-[#EB001B]' },
  { name: 'American Express', Icon: FaCcAmex, iconClassName: 'h-6 w-9 text-[#2E77BC]' },
  { name: 'Discover', Icon: FaCcDiscover, iconClassName: 'h-6 w-9 text-[#F76A1A]' },
  { name: 'PayPal', Icon: FaCcPaypal, iconClassName: 'h-6 w-9 text-[#003087]' },
  { name: 'Apple Pay', Icon: FaApplePay, iconClassName: 'h-6 w-9 text-[#111111]' },
];
```

- [ ] **Step 3: Render a labelled semantic list in the Footer bottom row**

Change the bottom row to `sm:items-end`. Replace the old icon `<div>` with:

```tsx
          <div className="sm:text-right">
            <p id="payment-methods-label" className="mb-2 text-[0.6875rem] font-semibold tracking-[0.12em] text-paper/50 uppercase">
              Accepted payment methods
            </p>
            <ul aria-labelledby="payment-methods-label" className="flex flex-wrap items-center gap-2 sm:justify-end">
              {paymentMethods.map(({ name, Icon, iconClassName }) => (
                <li
                  key={name}
                  data-payment-mark={name}
                  className="grid h-[34px] w-[52px] place-items-center rounded-md border border-white/15 bg-[#fffdfc] shadow-[0_1px_0_rgb(255_255_255_/_0.08)]"
                >
                  <Icon aria-hidden="true" focusable="false" className={iconClassName} />
                  <span className="sr-only">{name}</span>
                </li>
              ))}
            </ul>
          </div>
```

- [ ] **Step 4: Run the focused test and verify it passes**

Run:

```powershell
npm run test:foundation
```

Expected: 4 tests pass.

### Task 3: Verify engineering and visual quality

**Files:**
- Verify: `components/layout/Footer.tsx`
- Verify: `output/playwright/payment-marks-desktop.png`
- Verify: `output/playwright/payment-marks-mobile.png`

- [ ] **Step 1: Run static quality gates**

Run:

```powershell
npm run lint
npm run typecheck
npm run test:foundation
npm run build
npm audit --audit-level=moderate
```

Expected: every command exits 0; foundation reports 4 passing tests; build generates all routes; audit reports 0 vulnerabilities.

- [ ] **Step 2: Render the Footer after browser permission is available**

Start the production server on port 3003, open the homepage, scroll to the Footer, and capture:

```text
output/playwright/payment-marks-desktop.png  (1440px viewport)
output/playwright/payment-marks-mobile.png   (375px viewport)
```

Expected: six equal-height warm-white tiles, readable marks at full opacity, visible group label, no clipping, and no horizontal page overflow.

- [ ] **Step 3: Compare the accepted implementation screenshot with the supplied reference**

Inspect the current reference and final screenshots together. Reject and adjust the implementation if the final group still has tiny marks, inconsistent tile backgrounds, an isolated black Apple Pay tile, or uneven optical weight.

### Task 4: Record the completed improvement

**Files:**
- Modify: `D:/site-factory/HANDOVER-S003.md`
- Modify: `D:/site-factory/ERROR-LOG.md`

- [ ] **Step 1: Update the handover**

Record React Icons 5.7 as a dependency, the semantic six-method payment group, the final screenshot paths, and the successful verification commands.

- [ ] **Step 2: Add the lesson learned**

Record that small handcrafted payment marks with group opacity reduced brand recognition, and that maintained brand-library marks require optical sizing inside consistent tiles.

> No commit step is included because this project is intentionally not a Git repository. Do not initialize Git.
