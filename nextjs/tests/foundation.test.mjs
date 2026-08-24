import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { test } from 'node:test';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

async function sourceFiles(directory) {
  const entries = await readdir(new URL(directory, root), { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const path = `${directory}${entry.name}`;
    return entry.isDirectory() ? sourceFiles(`${path}/`) : /\.(?:ts|tsx|js|mjs)$/.test(entry.name) ? [path] : [];
  }));
  return nested.flat();
}

test('the Tailwind theme exposes the approved tokens and brand utility contract', async () => {
  const css = await read('app/globals.css');
  const required = [
    '@theme inline', '--color-paper', '--color-ink', '--color-primary', '--color-primary-hover',
    '--color-accent', '--color-surface', '--color-elevated', '--color-border', '--font-display',
    '@keyframes fade-in', '@keyframes rise-in', '@keyframes scale-in', '@keyframes shimmer',
    '@keyframes soft-pulse', '.metal-text', '.btn-brand', '.card-brand', '.divider-brand',
    '.glow-cta', '.skeleton-shimmer', '.link-underline', '.noise-overlay', '.glass', '.glass-dark',
    '.input-brand', '.section-elevated', '.prose-legal', '.line-clamp-1', '.line-clamp-2',
    '.line-clamp-3', '@media (prefers-reduced-motion: reduce)', ':focus-visible', '::-webkit-scrollbar',
  ];

  for (const token of required) assert.ok(css.includes(token), `missing CSS contract: ${token}`);
});

test('the component system has the required directory boundaries and CVA primitives', async () => {
  const expectedFiles = [
    'components/ui/Button.tsx', 'components/ui/Card.tsx', 'components/ui/Badge.tsx',
    'components/ui/Input.tsx', 'components/ui/Toast.tsx', 'components/layout/Header.tsx',
    'components/layout/Footer.tsx', 'components/product/ProductCard.tsx',
    'components/cart/CartDrawer.tsx', 'components/animations/RevealOnScroll.tsx',
    'components/animations/MagneticButton.tsx', 'components/layout/CookieBanner.tsx',
  ];

  for (const file of expectedFiles) {
    const source = await read(file);
    assert.ok(source.length > 40, `${file} should exist and contain an implementation`);
  }

  const primitives = await Promise.all(['Button', 'Card', 'Badge', 'Input'].map((name) => read(`components/ui/${name}.tsx`)));
  assert.ok(primitives.every((source) => source.includes('cva(')), 'every UI primitive should use CVA');

  const [button, css] = await Promise.all([read('components/ui/Button.tsx'), read('app/globals.css')]);
  for (const variant of ['primary:', 'secondary:', 'outline:', 'ghost:', 'danger:']) {
    assert.ok(button.includes(variant), `button missing required variant ${variant}`);
  }
  assert.ok(button.includes('btn-brand'), 'primary button should use the branded sweep contract');
  assert.ok(css.includes('.btn-brand::before') && css.includes('translateX'), 'btn-brand should define a CSS sweep layer');
});

test('header, footer, product card, cart and feedback components expose their behavior contracts', async () => {
  const [header, site, footer, product, cart, toast, cookie, reveal, magnetic] = await Promise.all([
    read('components/layout/Header.tsx'), read('config/site.ts'),
    read('components/layout/Footer.tsx'),
    read('components/product/ProductCard.tsx'), read('components/cart/CartDrawer.tsx'),
    read('components/ui/Toast.tsx'), read('components/layout/CookieBanner.tsx'),
    read('components/animations/RevealOnScroll.tsx'), read('components/animations/MagneticButton.tsx'),
  ]);

  for (const text of ['Kitchen & Pantry', 'Bathroom Storage', 'Baskets & Bins', 'Office & Desk', 'Closet & Entryway', 'Garage & Utility']) {
    assert.ok(header.includes('categories') && site.includes(text), `header data missing ${text}`);
  }
  assert.ok(header.includes('/shop?q='), 'header search should submit to /shop?q=');
  assert.ok(header.includes('/account'), 'header should link to account');
  assert.ok(header.includes('AnimatePresence'), 'mobile menu should use AnimatePresence');

  for (const text of ['Brand', 'Shop', 'Rooms', 'Help', 'Legal']) assert.ok(footer.includes(text), `footer missing ${text} column`);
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
    '<ul', 'data-payment-mark', 'className="grid w-fit grid-cols-3', 'h-[34px] w-[52px]', 'bg-[#fffdfc]', 'text-paper/50',
  ]) assert.ok(footer.includes(token), `footer payment group missing ${token}`);
  assert.ok(!footer.includes('function PaymentVisa'), 'footer should remove handcrafted payment SVG components');
  assert.ok(!footer.includes('<svg'), 'footer should not contain handcrafted SVG marks');
  assert.ok(!footer.includes('opacity-85'), 'brand marks should render at full opacity');
  assert.ok(footer.includes('Planned payment methods'), 'footer should label payment support as planned');
  assert.ok(!footer.includes('Accepted payment methods'), 'footer must not imply live payment acceptance');
  assert.ok(!/street|phone|tel:|Based in/i.test(footer), 'footer must not invent location or telephone information');
  for (const token of [
    'siteConfig.company.legalName',
    'siteConfig.company.addressLines',
    'siteConfig.company.supportEmail',
    'Operated by',
    '<address',
    'mailto:',
  ]) assert.ok(footer.includes(token), `footer company identity missing ${token}`);
  assert.ok(site.includes("{ label: 'Contact', href: '/contact' }"));

  assert.ok(product.includes('product.images[1]'), 'product card should support a second hover image');
  assert.ok(product.includes('compareAtPrice'), 'product card should conditionally support compare-at pricing');
  assert.ok(product.includes('useToast'), 'quick add should use the public toast hook');
  assert.ok(product.includes('data-quick-add-overlay'), 'quick add should render as an image-region overlay');

  for (const text of ['AnimatePresence', 'backdrop-blur', 'max-w-lg', 'type: "spring"', 'stiffness: 300', 'damping: 25', 'bg-black/70', '/checkout']) {
    assert.ok(cart.includes(text), `cart missing behavior: ${text}`);
  }
  for (const text of ['Your cart is empty', 'Start Shopping', 'previouslyFocused', 'querySelectorAll', 'firstFocusable', 'lastFocusable', 'event.shiftKey', '.focus()', "event.key === 'Escape'", "document.body.style.overflow = 'hidden'"]) {
    assert.ok(cart.includes(text), `cart missing accessibility behavior: ${text}`);
  }
  assert.ok(cart.includes('!dialogRef.current.contains(document.activeElement)'), 'cart should detect focus displaced by an unmounted control');
  assert.ok(cart.includes('event.shiftKey ? lastFocusable : firstFocusable'), 'displaced focus should wrap to the correct edge for Tab and Shift+Tab');
  assert.ok(toast.includes('aria-live="polite"'), 'toast region must be announced politely');
  assert.ok(toast.includes('export function useToast'), 'toast module should expose a useToast hook');
  assert.ok(footer.includes('useToast'), 'newsletter feedback should use the public toast hook');
  assert.ok(cookie.includes('localStorage'), 'cookie preference should be persisted');
  assert.ok(cookie.includes('Optional analytics are not active in this preview'), 'cookie copy should describe the current preview accurately');
  assert.ok(cookie.includes('Save necessary-only setting'), 'cookie banner should expose the only setting that currently exists');
  assert.ok(cookie.includes('href="/privacy"'), 'cookie banner should link to the privacy policy');
  assert.ok(cookie.includes('aria-label="Cookie information"'), 'cookie surface should not announce unavailable preferences');
  assert.ok(!cookie.includes('Accept optional cookies'), 'cookie banner must not offer inactive optional cookies');
  assert.ok(!cookie.includes("'all'"), 'cookie storage must not persist an unavailable all-cookies preference');
  assert.ok(cookie.includes('AnimatePresence') && cookie.includes('motion.'), 'cookie banner should animate with Framer Motion');
  assert.ok(cookie.includes('cookiePanelOpen') && cookie.includes('setCookiePanelOpen'), 'cookie banner should be reopenable after a preference is stored');
  assert.ok(footer.includes('setCookiePanelOpen(true)'), 'footer should reopen cookie choices through shared UI state');
  assert.ok(!site.includes("href: '#cookie-choices'"), 'cookie choices must not target an unmounted anchor');
  assert.ok(reveal.includes('whileInView'), 'reveal should use whileInView');
  assert.ok(magnetic.includes('useReducedMotion'), 'magnetic button should respect reduced motion');

  for (const token of ['navLinks', 'tagline', 'shipping:', 'legal:', 'freeShippingThreshold: 50']) {
    assert.ok(site.includes(token), `siteConfig missing ${token}`);
  }
  assert.ok(site.includes('Planned free shipping over $50'), 'siteConfig should mark the shipping threshold as pre-launch');
  for (const route of ['/shipping', '/order-issues', '/warranty', '/review-policy', '/accessibility']) {
    assert.ok(site.includes(route), `siteConfig missing policy destination ${route}`);
  }
  assert.ok(site.includes("label: 'Cookie information'"), 'footer should describe the current cookie surface accurately');
  assert.ok(header.includes('closeNavigation') && (header.match(/onClick=\{closeNavigation\}/g) ?? []).length >= 4, 'header links should explicitly close mobile navigation');
});

test('root layout loads variable fonts and mounts the shared shell', async () => {
  const layout = await read('app/layout.tsx');
  for (const token of ['Inter', 'Space_Grotesk', 'variable:', '<Header />', '<Footer />', '<CartDrawer />', '<ToastProvider>', '<CookieBanner />']) {
    assert.ok(layout.includes(token), `root layout missing: ${token}`);
  }
  assert.ok(!layout.includes('fonts.googleapis.com'), 'root layout should not use a Google Fonts link tag');
  assert.ok(!layout.includes('�?'), 'root layout should not contain corrupted copy');
  assert.ok(layout.includes('flex min-h-screen flex-col'), 'body should establish the full-height flex shell');
  assert.ok(layout.includes('id="main-content" className="flex-1"'), 'main should fill remaining height without duplicating the sticky header height');
});

test('public company identity has one safe configuration source', async () => {
  const [site, seo] = await Promise.all([read('config/site.ts'), read('lib/seo.ts')]);
  for (const token of [
    "legalName: 'RAMIREZ TRADE LLC'",
    "supportEmail: 'support@ramireztrade.com'",
    "formattedAddress: '5701 Truxtun Ave, Suite 200, Bakersfield, CA 93309, United States'",
    "const productionUrl = 'https://ramireztrade.com'",
  ]) assert.ok(site.includes(token), `company configuration missing ${token}`);
  assert.ok(site.includes('process.env.NEXT_PUBLIC_SITE_URL ?? productionUrl'));
  assert.ok(seo.includes("import { siteConfig } from '@/config/site'"));
  assert.ok(seo.includes('export const siteUrl = siteConfig.url'));
  assert.ok(!seo.includes('http://localhost:3003'));
});

test('runtime source excludes private identity and credit fields', async () => {
  const files = (await Promise.all(['app/', 'components/', 'config/', 'lib/'].map(sourceFiles))).flat()
    .filter((path) => !path.startsWith('lib/data/'));
  const combined = (await Promise.all(files.map(read))).join('\n');
  for (const pattern of [/\bssn\b/i, /dateOfBirth/i, /creditScore/i, /personalAddress/i, /socialSecurity/i]) {
    assert.ok(!pattern.test(combined), `runtime source contains forbidden private-data field ${pattern}`);
  }
});
