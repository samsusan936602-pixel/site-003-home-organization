import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const badgeVariants = cva('inline-flex items-center rounded-sm px-2 py-1 text-[0.6875rem] font-bold tracking-[0.08em] uppercase', {
  variants: {
    tone: {
      brand: 'bg-primary text-white',
      accent: 'bg-accent text-white',
      neutral: 'bg-surface text-ink',
      outline: 'border border-border bg-elevated text-ink',
    },
  },
  defaultVariants: { tone: 'brand' },
});

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
