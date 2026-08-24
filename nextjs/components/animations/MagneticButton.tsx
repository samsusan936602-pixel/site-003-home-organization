'use client';

import { motion, useMotionValue, useReducedMotion, useSpring, type HTMLMotionProps } from 'framer-motion';
import type { MouseEvent } from 'react';
import { buttonVariants, type ButtonProps } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

type MagneticButtonProps = HTMLMotionProps<'button'> & Pick<ButtonProps, 'variant' | 'size' | 'fullWidth'>;

export function MagneticButton({ className, variant, size, fullWidth, onMouseMove, onMouseLeave, ...props }: MagneticButtonProps) {
  const reduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 320, damping: 24, mass: 0.35 });
  const springY = useSpring(y, { stiffness: 320, damping: 24, mass: 0.35 });

  function handleMove(event: MouseEvent<HTMLButtonElement>) {
    if (!reduceMotion) {
      const bounds = event.currentTarget.getBoundingClientRect();
      x.set((event.clientX - bounds.left - bounds.width / 2) * 0.12);
      y.set((event.clientY - bounds.top - bounds.height / 2) * 0.12);
    }
    onMouseMove?.(event);
  }

  function handleLeave(event: MouseEvent<HTMLButtonElement>) {
    x.set(0);
    y.set(0);
    onMouseLeave?.(event);
  }

  return (
    <motion.button
      type="button"
      style={reduceMotion ? undefined : { x: springX, y: springY }}
      className={cn(buttonVariants({ variant, size, fullWidth }), className)}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      {...props}
    />
  );
}
