'use client';

import { ArrowRight, Mail } from 'lucide-react';
import Link from 'next/link';
import type { FormEvent } from 'react';
import { useToast } from '@/components/ui/Toast';
import { siteConfig } from '@/config/site';
import { useUI } from '@/lib/store/ui';

export function Footer() {
  const showToast = useToast();
  const cookiePanelOpen = useUI((state) => state.cookiePanelOpen);
  const setCookiePanelOpen = useUI((state) => state.setCookiePanelOpen);

  function handleNewsletter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    showToast({
      title: 'Newsletter preview',
      description: 'Email delivery will be connected before launch. No address was stored.',
      tone: 'info',
    });
    event.currentTarget.reset();
  }

  const columns = [
    { title: 'Brand', links: siteConfig.footer.brand },
    { title: 'Shop', links: siteConfig.footer.shop },
    { title: 'Rooms', links: siteConfig.footer.rooms },
    { title: 'Help', links: siteConfig.footer.help },
    { title: 'Legal', links: siteConfig.footer.legal },
  ];

  return (
    <footer className="bg-ink text-paper">
      <div className="container-brand py-12 sm:py-16">
        <div className="grid gap-7 border-b border-white/15 pb-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
          <div>
            <p className="font-display text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">Less searching. More settling in.</p>
            <p className="mt-3 max-w-lg text-sm leading-6 text-paper/65">Useful room edits, measuring notes, and selected storage ideas. Occasional and practical.</p>
          </div>
          <form onSubmit={handleNewsletter} className="flex flex-col gap-2 sm:flex-row lg:justify-end">
            <label htmlFor="newsletter-email" className="sr-only">Email address</label>
            <div className="relative w-full max-w-md">
              <Mail aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-paper/50" size={18} />
              <input id="newsletter-email" name="email" type="email" required autoComplete="email" placeholder="Email address" className="min-h-12 w-full rounded-md border border-white/25 bg-white/10 pl-10 pr-4 text-sm text-white placeholder:text-white/50 focus:border-white/60 focus:outline-none" />
            </div>
            <button type="submit" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-md bg-paper px-5 text-sm font-semibold text-ink transition-colors hover:bg-surface">
              Join the edit <ArrowRight aria-hidden="true" size={17} />
            </button>
          </form>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-10 py-10 sm:grid-cols-3 lg:grid-cols-5">
          {columns.map((column) => (
            <div key={column.title}>
              <h2 className="text-xs font-bold tracking-[0.12em] text-paper/55 uppercase">{column.title}</h2>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={('href' in link ? link.href : link.action) + link.label}>
                    {'href' in link ? (
                      <Link href={link.href} className="link-underline text-sm text-paper/75 transition-colors hover:text-white">{link.label}</Link>
                    ) : (
                      <button
                        type="button"
                        aria-controls="cookie-choices"
                        aria-expanded={cookiePanelOpen}
                        onClick={() => setCookiePanelOpen(true)}
                        className="link-underline text-left text-sm text-paper/75 transition-colors hover:text-white"
                      >
                        {link.label}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-5 border-t border-white/15 pt-6 sm:flex-row sm:items-end sm:justify-between">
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
          <p className="max-w-xs text-xs leading-5 text-paper/55 sm:text-right">Payments are securely processed by Stripe.</p>
        </div>
      </div>
    </footer>
  );
}
