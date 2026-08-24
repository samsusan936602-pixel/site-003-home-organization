'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Cookie } from 'lucide-react';
import Link from 'next/link';
import { useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { useUI } from '@/lib/store/ui';

const STORAGE_KEY = 'organize-home:cookie-preference:v1';

export function CookieBanner() {
  const reduceMotion = useReducedMotion();
  const cookiePanelOpen = useUI((state) => state.cookiePanelOpen);
  const setCookiePanelOpen = useUI((state) => state.setCookiePanelOpen);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === null) setCookiePanelOpen(true);
    } catch {
      setCookiePanelOpen(true);
    }
  }, [setCookiePanelOpen]);

  function savePreference() {
    try {
      window.localStorage.setItem(STORAGE_KEY, 'necessary');
    } finally {
      setCookiePanelOpen(false);
    }
  }

  return (
    <AnimatePresence>
      {cookiePanelOpen ? (
        <motion.aside
          id="cookie-choices"
          aria-label="Cookie information"
          initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
          transition={{ duration: reduceMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-4 bottom-4 z-[120] mx-auto max-w-3xl rounded-xl border border-border bg-elevated p-5 shadow-lift sm:p-6"
        >
          <div className="flex items-start gap-3">
            <Cookie aria-hidden="true" className="mt-0.5 shrink-0 text-primary" size={22} />
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-base font-semibold">Cookie information</h2>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">This site stores one necessary preference in local browser storage so this notice stays dismissed. Optional analytics are not active.</p>
              <p className="mt-2 text-xs leading-5 text-muted">Read the <Link href="/privacy" className="link-underline text-primary">Privacy policy</Link> for details about how we handle information.</p>
              <div className="mt-4">
                <Button size="sm" onClick={savePreference}>Save necessary-only setting</Button>
              </div>
            </div>
          </div>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}
