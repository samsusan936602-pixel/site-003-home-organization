'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, CircleAlert, Info, X } from 'lucide-react';
import { useEffect } from 'react';
import { useUI, type ToastMessage } from '@/lib/store/ui';

export function useToast() {
  return useUI((state) => state.showToast);
}

function ToastItem({ toast }: { toast: ToastMessage }) {
  const dismissToast = useUI((state) => state.dismissToast);
  const reduceMotion = useReducedMotion();
  const Icon = toast.tone === 'error' ? CircleAlert : toast.tone === 'info' ? Info : CheckCircle2;

  useEffect(() => {
    const timer = window.setTimeout(() => dismissToast(toast.id), 4200);
    return () => window.clearTimeout(timer);
  }, [dismissToast, toast.id]);

  return (
    <motion.div
      layout
      initial={reduceMotion ? false : { opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
      className="flex w-full items-start gap-3 rounded-lg border border-border bg-elevated p-4 text-ink shadow-lift sm:w-96"
    >
      <Icon aria-hidden="true" className={toast.tone === 'error' ? 'text-danger' : toast.tone === 'info' ? 'text-primary' : 'text-success'} size={20} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{toast.title}</p>
        {toast.description ? <p className="mt-1 text-xs leading-5 text-muted">{toast.description}</p> : null}
      </div>
      <button type="button" onClick={() => dismissToast(toast.id)} className="rounded-sm p-1 text-muted hover:bg-surface hover:text-ink" aria-label="Dismiss notification">
        <X aria-hidden="true" size={16} />
      </button>
    </motion.div>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const toasts = useUI((state) => state.toasts);

  return (
    <>
      {children}
      <div aria-live="polite" aria-atomic="false" className="pointer-events-none fixed inset-x-4 bottom-4 z-[130] flex flex-col items-end gap-2">
        <AnimatePresence>{toasts.map((toast) => <div className="pointer-events-auto" key={toast.id}><ToastItem toast={toast} /></div>)}</AnimatePresence>
      </div>
    </>
  );
}
