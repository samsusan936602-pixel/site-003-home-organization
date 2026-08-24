import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

test('home is an eight-section evidence-led storefront', async () => {
  const [home, featured] = await Promise.all([read('app/page.tsx'), read('components/home/FeaturedProducts.tsx')]);
  assert.equal((home.match(/data-home-section=/g) ?? []).length, 8);
  for (const copy of [
    'Make room for the way you live.', '120 storage tools checked', 'Trust Bar',
    'Category Tiles', 'Featured Products', 'Guides', 'Brand Proof', 'Brand Story', 'Reviews',
    'We cut the list before asking you to browse it.',
  ]) assert.ok(home.includes(copy), `home missing ${copy}`);
  assert.ok(home.includes('FeaturedProducts'));
  assert.ok(featured.includes("limit: 4"));
  assert.ok(!featured.includes('slice(0, 4)'), 'Featured must trust the API limit instead of filtering twice');
  for (const category of ['kitchen', 'bathroom', 'closet', 'garage']) assert.ok(home.includes(`${category}:`));
  for (const guide of ['measure-a-cabinet', 'bathroom-reset', 'garage-drop-zone']) assert.ok(home.includes(guide));
  assert.ok(home.includes('data-category-tile=') && home.includes('data-guide-card='));
  assert.ok((home.match(/<RevealOnScroll/g) ?? []).length >= 8, 'all eight sections should use the shared reveal behavior');
  for (const reviewToken of ['review.location', 'review.verified', 'product.title', 'slice(0, 3)']) assert.ok(home.includes(reviewToken), `reviews missing ${reviewToken}`);
  for (const token of [
    'className="card-brand flex h-full flex-col p-6"',
    'data-review-footer',
    'className="mt-auto border-t border-border pt-4 md:h-[7.5rem]"',
  ]) assert.ok(home.includes(token), `review alignment missing ${token}`);
  assert.ok(home.includes('RevealOnScroll'));
  for (const banned of ['Hero Image', 'placeholder', 'Discover Something Special', 'curated collection', 'premium products', 'Customer A.', '�?']) {
    assert.ok(!home.toLowerCase().includes(banned.toLowerCase()), `home contains banned copy: ${banned}`);
  }
});

test('shop delegates filtering to API and keeps URL state', async () => {
  const [page, client] = await Promise.all([read('app/shop/page.tsx'), read('components/shop/ShopClient.tsx')]);
  assert.ok(page.includes('<Suspense') && page.includes('ShopClient'));
  for (const token of ['useSearchParams', "params.get('cat')", "params.get('sort')", "params.get('q')", 'api.getProducts', 'data?.filters', 'data?.count']) {
    assert.ok(client.includes(token), `shop missing ${token}`);
  }
  assert.ok(!client.includes('.filter('), 'shop must not maintain a second product filtering implementation');
  assert.ok(client.includes('router.replace') && client.includes('URLSearchParams'));
  assert.ok(client.includes('No products match'));
});

test('account is a local demo without credential transport', async () => {
  const account = await read('components/account/AccountForm.tsx');
  assert.ok(account.includes('Demo interface — authentication is not connected.'));
  assert.ok(account.includes('Sign in') && account.includes('Register'));
  assert.ok(account.includes('showPassword'));
  for (const token of ['role="tablist"', 'role="tab"', 'aria-controls', 'aria-selected', 'role="tabpanel"', 'aria-labelledby', "'ArrowLeft'", "'ArrowRight'", "'Home'", "'End'", '.focus()']) {
    assert.ok(account.includes(token), `account tabs missing ${token}`);
  }
  assert.ok(!/fetch\(|axios|localStorage|sessionStorage|\/api\/auth/.test(account));
});

test('home scene cards render room icons and package exposes page tests', async () => {
  const [home, pkg] = await Promise.all([read('app/page.tsx'), read('package.json')]);
  for (const icon of ['CookingPot', 'Bath', 'DoorOpen', 'Wrench']) assert.ok(home.includes(icon), `home missing ${icon}`);
  assert.ok(home.includes('selectHeroScene') && home.includes('selectCategoryScenes'));
  const pageTestScript = JSON.parse(pkg).scripts['test:pages'];
  for (const testFile of ['pages.contract.test.mjs', 'page-content.test.ts', 'shop-behavior.test.tsx']) {
    assert.ok(pageTestScript.includes(testFile), `test:pages must run ${testFile}`);
  }
});

test('routes, metadata, json-ld, sitemap and robots are present', async () => {
  const expected = [
    'about', 'account', 'guides', 'returns', 'privacy', 'refund', 'terms',
    'shipping', 'order-issues', 'warranty', 'review-policy', 'accessibility', 'contact',
  ];
  for (const route of expected) {
    const source = await read(`app/${route}/page.tsx`);
    assert.ok(source.includes('metadata'), `${route} needs metadata`);
  }
  const [product, sitemap, robots, seo] = await Promise.all([
    read('app/product/[id]/page.tsx'), read('app/sitemap.ts'), read('app/robots.ts'), read('lib/seo.ts'),
  ]);
  for (const token of ['generateStaticParams', 'generateMetadata', "'@type': 'Product'", 'application/ld+json', 'notFound()']) assert.ok(product.includes(token));
  assert.ok(sitemap.includes('allProducts') && sitemap.includes('siteConfig.categories') && sitemap.includes('/guides'));
  for (const route of ['/shipping', '/order-issues', '/warranty', '/review-policy', '/accessibility']) {
    assert.ok(sitemap.includes(route), `sitemap missing ${route}`);
  }
  assert.ok(robots.includes('MetadataRoute.Robots') && robots.includes('sitemap'));
  assert.ok(seo.includes('siteConfig.url'));
});

test('contact page publishes the verified business channel without inventing services', async () => {
  const [contact, sitemap] = await Promise.all([read('app/contact/page.tsx'), read('app/sitemap.ts')]);
  for (const token of [
    'siteConfig.company.legalName',
    'siteConfig.company.addressLines',
    'siteConfig.company.supportEmail',
    'mailto:',
    'Do not mail returns',
    'Return authorization',
  ]) assert.ok(contact.includes(token), `contact page missing ${token}`);
  assert.ok(sitemap.includes("'/contact'"));
  assert.ok(!/phone|tel:|24\/7|guaranteed response/i.test(contact));
});

test('policy copy supports US orders and uses the shared thirty-day return window', async () => {
  const [site, home, details, returns, refund, terms, privacy, legal, shipping, orderIssues, warranty, reviewPolicy, accessibility] = await Promise.all([
    read('config/site.ts'),
    read('app/page.tsx'),
    read('components/pages/ProductDetails.tsx'),
    read('app/returns/page.tsx'),
    read('app/refund/page.tsx'),
    read('app/terms/page.tsx'),
    read('app/privacy/page.tsx'),
    read('components/pages/LegalPage.tsx'),
    read('app/shipping/page.tsx'),
    read('app/order-issues/page.tsx'),
    read('app/warranty/page.tsx'),
    read('app/review-policy/page.tsx'),
    read('app/accessibility/page.tsx'),
  ]);
  const combined = [home, details, returns, refund, terms, privacy, legal, shipping, orderIssues, warranty, reviewPolicy, accessibility].join('\n');
  assert.ok(site.includes('returnsWindowDays: 30'));
  assert.ok(home.includes('siteConfig.shipping.returnsWindowDays'));
  assert.ok(returns.includes('siteConfig.shipping.returnsWindowDays'));
  assert.ok(returns.includes('${returnWindowDays}-day'));
  assert.ok(returns.includes('calendar days after delivery'));
  assert.ok(!combined.includes('Verified purchase'));
  assert.ok(home.includes('Verified on source marketplace'));
  assert.ok(details.includes('Verified on source marketplace'));
  assert.ok(home.includes('/review-policy') && details.includes('/review-policy'));
  assert.ok(!/@organizehome\.com|USPS|UPS|FedEx|Based in the United States/i.test(combined));
  for (const token of ['Processing and delivery estimates', 'Destinations and shipping fees', 'Tracking and delivery issues']) {
    assert.ok(shipping.includes(token), `shipping policy missing ${token}`);
  }
  for (const token of ['Damaged, incorrect, or incomplete orders', 'Packages marked delivered', 'Evidence that may be requested']) {
    assert.ok(orderIssues.includes(token), `order issues policy missing ${token}`);
  }
  for (const token of ['No separate written commercial warranty', 'Manufacturer coverage', 'Statutory rights']) {
    assert.ok(warranty.includes(token), `warranty policy missing ${token}`);
  }
  for (const token of ['Verified on source marketplace', 'selected promotional subset', 'internal source audit manifest', 'No incentives from Organize Home']) {
    assert.ok(reviewPolicy.includes(token), `review policy missing ${token}`);
  }
  for (const token of ['Keyboard and structure', 'Motion and responsive layouts', 'does not claim WCAG certification', 'Feedback channel']) {
    assert.ok(accessibility.includes(token), `accessibility policy missing ${token}`);
  }
  for (const token of ['Data inventory', 'How information is used', 'Sharing and sale', 'Retention', 'Security', 'Children', 'Browser signals', 'State privacy rights', 'Policy changes']) {
    assert.ok(privacy.includes(token), `privacy policy missing ${token}`);
  }
  for (const token of ['Eligibility and service boundary', 'Orders, payments, taxes, and cancellation', 'Third-party links', 'Warranty boundary', 'Rights that cannot be waived', 'Changes to these terms']) {
    assert.ok(terms.includes(token), `terms policy missing ${token}`);
  }
  assert.ok(!terms.includes('A verified company identity and support contact must be added'), 'terms must not claim the now-published company contact is missing');
  assert.ok(!privacy.includes('A verified privacy contact'), 'privacy must not claim the now-published contact is missing');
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
  const [checkout, checkoutClient] = await Promise.all([read('app/checkout/page.tsx'), read('components/pages/CheckoutPageClient.tsx')]);
  assert.ok(checkout.includes('Secure checkout'));
  assert.ok(checkoutClient.includes('EmbeddedCheckout'));
  assert.ok(checkoutClient.includes('Your cart is empty'));
  assert.ok(checkoutClient.includes('Order summary'));
  assert.ok(!checkoutClient.includes('orders cannot be placed'));
});

test('product purchase controls stack on narrow screens', async () => {
  const details = await read('components/pages/ProductDetails.tsx');
  assert.ok(details.includes('mt-7 flex flex-col gap-3 sm:flex-row'));
  assert.ok(details.includes('self-start border border-border'));
  assert.ok(details.includes('Free US shipping over $50'));
  assert.ok(!details.includes('product.shippingInfo'), 'product page should not present a source-retailer shipping policy as the store policy');
});

test('live commerce surfaces do not describe payment as a preview', async () => {
  const [home, footer, cookieBanner] = await Promise.all([
    read('app/page.tsx'),
    read('components/layout/Footer.tsx'),
    read('components/layout/CookieBanner.tsx'),
  ]);
  const commerceCopy = [home, footer, cookieBanner].join('\n');
  assert.ok(commerceCopy.includes('Secure payment'));
  assert.ok(commerceCopy.includes('Payments are securely processed by Stripe.'));
  assert.ok(!commerceCopy.includes('Checkout preview'));
  assert.ok(!commerceCopy.includes('Planned payment methods'));
  assert.ok(!commerceCopy.includes('Cookies in this preview'));
});
