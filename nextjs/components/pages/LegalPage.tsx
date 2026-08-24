import type { ReactNode } from 'react';
import { RevealOnScroll } from '@/components/animations/RevealOnScroll';

export function LegalPage({ eyebrow = 'Store policy', title, intro, children }: { eyebrow?: string; title: string; intro: string; children: ReactNode }) {
  return <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6"><RevealOnScroll><p className="text-xs font-semibold uppercase tracking-[.16em] text-primary">{eyebrow}</p><h1 className="mt-3 text-4xl font-semibold tracking-[-.045em] sm:text-5xl">{title}</h1><p className="mt-5 max-w-2xl text-base leading-7 text-muted">{intro}</p><p className="mt-4 text-xs text-muted">Last reviewed August 3, 2026 · Development policy pending pre-launch legal and operational review</p></RevealOnScroll><RevealOnScroll delay={.05} className="prose-legal mt-12">{children}</RevealOnScroll></div>;
}
