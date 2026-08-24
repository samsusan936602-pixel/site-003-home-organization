export const categories = [
  { id: 'kitchen', slug: 'kitchen', name: 'Kitchen & Pantry', description: 'Order for everyday cooking, prep, and pantry staples.' },
  { id: 'bathroom', slug: 'bathroom', name: 'Bathroom Storage', description: 'Calm counters, cabinets, and shower essentials.' },
  { id: 'storage', slug: 'storage', name: 'Baskets & Bins', description: 'Flexible containers for the things that move with life.' },
  { id: 'office', slug: 'office', name: 'Office & Desk', description: 'Focused storage for paperwork, cables, and supplies.' },
  { id: 'closet', slug: 'closet', name: 'Closet & Entryway', description: 'A better landing place for clothes, shoes, and daily carry.' },
  { id: 'garage', slug: 'garage', name: 'Garage & Utility', description: 'Practical systems for tools, cleaning, and utility zones.' },
] as const;

const productionUrl = 'https://ramireztrade.com';

export const siteConfig = {
  name: 'Organize Home',
  tagline: 'Make room for the way you live.',
  description: 'Thoughtfully selected storage for calmer, more useful rooms.',
  announcement: 'Free US shipping on orders over $50',
  company: {
    legalName: 'RAMIREZ TRADE LLC',
    supportEmail: 'support@ramireztrade.com',
    formattedAddress: '5701 Truxtun Ave, Suite 200, Bakersfield, CA 93309, United States',
    addressLines: ['5701 Truxtun Ave, Suite 200', 'Bakersfield, CA 93309', 'United States'],
    productionUrl,
  },
  url: process.env.NEXT_PUBLIC_SITE_URL ?? productionUrl,
  categories,
  navLinks: [
    { label: 'Shop', href: '/shop' },
    { label: 'Guides', href: '/guides' },
    { label: 'About', href: '/about' },
  ],
  shipping: {
    freeShippingThreshold: 50,
    standardShippingRate: 6.99,
    processingBusinessDays: 2,
    deliveryBusinessDays: { minimum: 3, maximum: 7 },
    message: 'Free US shipping on orders over $50',
    returnsWindowDays: 30,
    secureCheckout: true,
  },
  legal: {
    privacy: '/privacy',
    terms: '/terms',
    returns: '/returns',
    refunds: '/refund',
    shipping: '/shipping',
    orderIssues: '/order-issues',
    warranty: '/warranty',
    reviews: '/review-policy',
    accessibility: '/accessibility',
  },
  footer: {
    brand: [
      { label: 'Our story', href: '/about' },
      { label: 'Selection standards', href: '/about#standards' },
      { label: 'Guides', href: '/guides' },
    ],
    shop: [
      { label: 'All products', href: '/shop' },
      { label: 'Featured', href: '/shop?sort=featured' },
      { label: 'Top rated', href: '/shop?sort=rating' },
    ],
    rooms: categories.map((category) => ({ label: category.name, href: `/shop?cat=${category.slug}` })),
    help: [
      { label: 'Contact', href: '/contact' },
      { label: 'Returns', href: '/returns' },
      { label: 'Refunds', href: '/refund' },
      { label: 'Shipping & delivery', href: '/shipping' },
      { label: 'Order issues', href: '/order-issues' },
      { label: 'Warranty', href: '/warranty' },
    ],
    legal: [
      { label: 'Privacy', href: '/privacy' },
      { label: 'Terms', href: '/terms' },
      { label: 'Accessibility', href: '/accessibility' },
      { label: 'Review transparency', href: '/review-policy' },
      { label: 'Cookie information', action: 'cookie-preferences' },
    ],
  },
} as const;

export type CategorySlug = (typeof categories)[number]['slug'];
