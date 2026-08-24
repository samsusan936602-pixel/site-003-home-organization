import { cva, type VariantProps } from 'class-variance-authority';
import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const inputVariants = cva('input-brand min-h-11 px-3.5 text-sm', {
  variants: {
    state: {
      default: '',
      error: 'border-danger focus:border-danger focus:shadow-[0_0_0_3px_rgb(154_67_61/0.12)]',
      success: 'border-success focus:border-success focus:shadow-[0_0_0_3px_rgb(71_99_74/0.12)]',
    },
  },
  defaultVariants: { state: 'default' },
});

export interface InputProps extends InputHTMLAttributes<HTMLInputElement>, VariantProps<typeof inputVariants> {}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ className, state, ...props }, ref) {
  return <input ref={ref} className={cn(inputVariants({ state }), className)} {...props} />;
});
