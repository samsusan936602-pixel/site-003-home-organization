'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { Button, buttonVariants } from '@/components/ui/Button';
import { formatUSD } from '@/lib/format';
import { cartCount, cartTotal, useCart } from '@/lib/store/cart';
import { useUI } from '@/lib/store/ui';

const dialogTransition = { type: "spring", stiffness: 300, damping: 25, mass: 0.8 } as const;
const focusableSelector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function CartDrawer() {
  const items = useCart((state) => state.items);
  const remove = useCart((state) => state.remove);
  const updateQty = useCart((state) => state.updateQty);
  const open = useUI((state) => state.cartOpen);
  const setCart = useUI((state) => state.setCart);
  const reduceMotion = useReducedMotion();
  const dialogRef = useRef<HTMLElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const count = cartCount(items);
  const total = cartTotal(items);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    previouslyFocused.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusFrame = window.requestAnimationFrame(() => {
      const firstFocusable = dialogRef.current?.querySelectorAll<HTMLElement>(focusableSelector)[0];
      firstFocusable?.focus();
    });
    const handleDialogKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setCart(false);
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(focusableSelector));
      const firstFocusable = focusable[0];
      const lastFocusable = focusable[focusable.length - 1];
      if (!firstFocusable || !lastFocusable) return;
      if (!dialogRef.current.contains(document.activeElement)) {
        event.preventDefault();
        const focusTarget = event.shiftKey ? lastFocusable : firstFocusable;
        focusTarget.focus();
        return;
      }
      if (event.shiftKey && document.activeElement === firstFocusable) {
        event.preventDefault();
        lastFocusable.focus();
      } else if (!event.shiftKey && document.activeElement === lastFocusable) {
        event.preventDefault();
        firstFocusable.focus();
      }
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleDialogKey);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleDialogKey);
      previouslyFocused.current?.focus();
    };
  }, [open, setCart]);

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 sm:p-6">
          <motion.button
            type="button"
            aria-label="Close cart"
            className="absolute inset-0 cursor-default bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCart(false)}
          />
          <motion.section
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            initial={reduceMotion ? false : { opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.97 }}
            transition={reduceMotion ? { duration: 0 } : dialogTransition}
            className="relative flex max-h-[min(46rem,calc(100dvh-2rem))] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-white/20 bg-elevated shadow-[0_30px_100px_rgb(0_0_0/0.34)]"
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6">
              <div>
                <h2 id="cart-title" className="font-display text-xl font-semibold tracking-[-0.03em]">Your cart</h2>
                <p className="mt-0.5 text-xs text-muted">{count} {count === 1 ? 'item' : 'items'}</p>
              </div>
              <button type="button" onClick={() => setCart(false)} aria-label="Close cart" className="rounded-md p-2 text-muted transition-colors hover:bg-surface hover:text-ink">
                <X aria-hidden="true" size={20} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6">
              {items.length === 0 ? (
                <div className="flex min-h-72 flex-col items-center justify-center text-center">
                  <span className="flex size-14 items-center justify-center rounded-full bg-surface text-primary"><ShoppingBag aria-hidden="true" size={25} /></span>
                  <h3 className="mt-5 font-display text-lg font-semibold">Your cart is empty</h3>
                  <p className="mt-2 max-w-xs text-sm leading-6 text-muted">Add a useful organizer and it will stay ready here while you browse.</p>
                  <Button className="mt-5" onClick={() => setCart(false)}>Start Shopping</Button>
                </div>
              ) : (
                <ul className="space-y-5">
                  {items.map((item) => (
                    <li key={`${item.productId}-${item.variant}`} className="grid grid-cols-[5.5rem_1fr_auto] gap-3 border-b border-border pb-5 last:border-0">
                      <div className="relative aspect-square overflow-hidden rounded-md bg-surface">
                        <Image src={item.image} alt={item.title} fill sizes="88px" className="object-cover" />
                      </div>
                      <div className="min-w-0">
                        <Link href={`/product/${item.productId}`} onClick={() => setCart(false)} className="line-clamp-2 text-sm font-semibold leading-5 hover:text-primary-hover">{item.title}</Link>
                        <p className="mt-1 line-clamp-1 text-xs text-muted">{item.variant}</p>
                        <div className="mt-3 inline-flex items-center rounded-md border border-border" aria-label={`Quantity for ${item.title}`}>
                          <button type="button" onClick={() => updateQty(item.productId, item.variant, item.qty - 1)} aria-label={`Decrease ${item.title} quantity`} className="flex size-8 items-center justify-center text-muted hover:bg-surface hover:text-ink"><Minus aria-hidden="true" size={14} /></button>
                          <span className="w-8 text-center text-xs font-semibold" aria-live="polite">{item.qty}</span>
                          <button type="button" onClick={() => updateQty(item.productId, item.variant, item.qty + 1)} aria-label={`Increase ${item.title} quantity`} className="flex size-8 items-center justify-center text-muted hover:bg-surface hover:text-ink"><Plus aria-hidden="true" size={14} /></button>
                        </div>
                      </div>
                      <div className="flex flex-col items-end justify-between">
                        <button type="button" onClick={() => remove(item.productId, item.variant)} aria-label={`Remove ${item.title}`} className="rounded-md p-2 text-muted hover:bg-surface hover:text-danger"><Trash2 aria-hidden="true" size={16} /></button>
                        <span className="text-sm font-semibold">{formatUSD(item.price * item.qty)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 ? (
              <div className="border-t border-border bg-surface/70 px-5 py-5 sm:px-6">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-semibold">Subtotal</span>
                  <span className="font-display text-xl font-semibold">{formatUSD(total)}</span>
                </div>
                <p className="mt-1 text-xs leading-5 text-muted">Shipping and taxes are calculated at checkout.</p>
                <Link href="/checkout" onClick={() => setCart(false)} className={buttonVariants({ fullWidth: true, size: 'lg', className: 'mt-4' })}>Checkout</Link>
                <Button variant="quiet" fullWidth className="mt-1" onClick={() => setCart(false)}>Continue shopping</Button>
              </div>
            ) : null}
          </motion.section>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
