import type { Metadata } from 'next';
import { AccountForm } from '@/components/account/AccountForm';
import { RevealOnScroll } from '@/components/animations/RevealOnScroll';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata('Account demo', 'Preview the future Organize Home account experience.', '/account', { noIndex: true });

export default function AccountPage() { return <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6"><RevealOnScroll className="mx-auto mb-10 max-w-xl text-center"><p className="section-kicker">Account prototype</p><h1 className="text-4xl font-semibold tracking-[-.045em]">A place for future order details.</h1><p className="mt-4 text-sm leading-6 text-muted">Authentication is intentionally not connected during this development phase.</p></RevealOnScroll><RevealOnScroll delay={.06}><AccountForm /></RevealOnScroll></div>; }
