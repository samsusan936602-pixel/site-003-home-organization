import { cva, type VariantProps } from 'class-variance-authority';
import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const cardVariants = cva('rounded-xl', {
  variants: {
    variant: {
      elevated: 'border border-border bg-elevated shadow-soft',
      surface: 'bg-surface',
      outline: 'border border-border bg-transparent',
      plain: 'bg-transparent',
    },
    padding: { none: '', sm: 'p-4', md: 'p-6', lg: 'p-8' },
  },
  defaultVariants: { variant: 'elevated', padding: 'md' },
});

export interface CardProps extends HTMLAttributes<HTMLDivElement>, VariantProps<typeof cardVariants> {}

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { className, variant, padding, ...props },
  ref,
) {
  return <div ref={ref} className={cn(cardVariants({ variant, padding }), className)} {...props} />;
});
