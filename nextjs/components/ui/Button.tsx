import { cva, type VariantProps } from 'class-variance-authority';
import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  'inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-md px-5 text-sm font-semibold transition-[background-color,color,border-color,transform,box-shadow] duration-200 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-45 active:scale-[0.98]',
  {
    variants: {
      variant: {
        primary: 'btn-brand bg-primary text-white shadow-[0_10px_24px_rgb(154_92_69/0.18)] hover:bg-primary-hover',
        secondary: 'bg-accent text-white hover:bg-[#4f654d]',
        outline: 'border border-primary bg-transparent text-primary-hover hover:bg-primary hover:text-white',
        ghost: 'bg-transparent text-ink hover:bg-surface',
        quiet: 'bg-transparent px-3 text-ink hover:bg-surface',
        danger: 'bg-danger text-white hover:bg-[#7e332f]',
      },
      size: {
        sm: 'min-h-9 px-3 text-xs',
        md: 'min-h-11 px-5 text-sm',
        lg: 'min-h-12 px-7 text-base',
        icon: 'size-11 p-0',
      },
      fullWidth: { true: 'w-full', false: '' },
    },
    defaultVariants: { variant: 'primary', size: 'md', fullWidth: false },
  },
);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant, size, fullWidth, type = 'button', ...props },
  ref,
) {
  return <button ref={ref} type={type} className={cn(buttonVariants({ variant, size, fullWidth }), className)} {...props} />;
});
