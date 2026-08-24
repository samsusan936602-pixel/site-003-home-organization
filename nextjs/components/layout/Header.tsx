'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Menu, Search, ShoppingBag, UserRound, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { categories, siteConfig } from '@/config/site';
import { cartCount, useCart } from '@/lib/store/cart';
import { useUI } from '@/lib/store/ui';

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const count = useCart((state) => cartCount(state.items));
  const setCart = useUI((state) => state.setCart);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  function closeNavigation() {
    setMenuOpen(false);
    setSearchOpen(false);
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = query.trim();
    router.push(value ? `/shop?q=${encodeURIComponent(value)}` : '/shop');
    setSearchOpen(false);
    setMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-paper/95 text-ink backdrop-blur-xl">
      <div className="bg-ink px-4 py-2 text-center text-[0.6875rem] font-semibold tracking-[0.08em] text-paper uppercase">
        {siteConfig.announcement}
      </div>
      <div className="container-brand flex h-16 items-center gap-3 lg:gap-6">
        <Link href="/" onClick={closeNavigation} aria-label="Organize Home, home" className="shrink-0 font-display text-lg font-semibold tracking-[-0.035em] sm:text-xl">
          Organize Home
        </Link>

        <nav aria-label="Room categories" className="hidden min-w-0 flex-1 items-center justify-center gap-3 xl:flex">
          {categories.map((category) => (
            <Link key={category.slug} href={`/shop?cat=${category.slug}`} onClick={closeNavigation} className="link-underline whitespace-nowrap py-2 text-xs font-medium text-muted transition-colors hover:text-ink">
              {category.name}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <button type="button" aria-label="Search products" aria-expanded={searchOpen} onClick={() => setSearchOpen((open) => !open)} className="rounded-md p-2.5 text-muted transition-colors hover:bg-surface hover:text-ink">
            <Search aria-hidden="true" size={20} />
          </button>
          <Link href="/account" onClick={closeNavigation} aria-label="Account" className="hidden rounded-md p-2.5 text-muted transition-colors hover:bg-surface hover:text-ink sm:block">
            <UserRound aria-hidden="true" size={20} />
          </Link>
          <button type="button" aria-label={`Open cart with ${count} items`} onClick={() => { closeNavigation(); setCart(true); }} className="relative rounded-md p-2.5 text-muted transition-colors hover:bg-surface hover:text-ink">
            <ShoppingBag aria-hidden="true" size={20} />
            {count > 0 ? <span className="absolute right-0.5 top-0.5 flex min-h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[0.625rem] font-bold leading-none text-white">{count}</span> : null}
          </button>
          <button type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)} className="rounded-md p-2.5 text-muted transition-colors hover:bg-surface hover:text-ink xl:hidden">
            {menuOpen ? <X aria-hidden="true" size={21} /> : <Menu aria-hidden="true" size={21} />}
          </button>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {searchOpen ? (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-border bg-elevated"
          >
            <form onSubmit={submitSearch} role="search" className="container-brand flex gap-2 py-3">
              <label htmlFor="site-search" className="sr-only">Search products</label>
              <input id="site-search" autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search shelves, baskets, organizers..." className="input-brand min-h-11 flex-1 px-4 text-sm" />
              <button type="submit" className="btn-brand min-h-11 shrink-0 px-5 text-sm font-semibold">Search</button>
            </form>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {menuOpen ? (
          <motion.nav
            aria-label="Mobile navigation"
            initial={reduceMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            className="absolute inset-x-0 top-full max-h-[calc(100dvh-6rem)] overflow-y-auto border-b border-border bg-elevated px-4 py-5 shadow-lift xl:hidden"
          >
            <div className="mx-auto grid max-w-7xl gap-1 sm:grid-cols-2">
              {categories.map((category) => (
                <Link key={category.slug} href={`/shop?cat=${category.slug}`} onClick={closeNavigation} className="rounded-md px-3 py-3 text-sm font-medium hover:bg-surface">
                  {category.name}
                </Link>
              ))}
              {siteConfig.navLinks.map((link) => (
                <Link key={link.href} href={link.href} onClick={closeNavigation} className="rounded-md px-3 py-3 text-sm font-medium hover:bg-surface">{link.label}</Link>
              ))}
              <Link href="/account" onClick={closeNavigation} className="rounded-md px-3 py-3 text-sm font-medium hover:bg-surface sm:hidden">Account</Link>
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
