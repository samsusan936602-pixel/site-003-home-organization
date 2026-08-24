'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MagneticButton } from '@/components/animations/MagneticButton';
import { buttonVariants } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

export function HeroActions() {
  const router = useRouter();
  return <div className="mt-9 flex flex-wrap gap-3"><MagneticButton onClick={() => router.push('/shop')}>Shop all 120 <ArrowRight size={17} aria-hidden="true" /></MagneticButton><Link href="/about" className={cn(buttonVariants({ variant: 'outline' }), 'border-paper/40 text-paper hover:bg-paper hover:text-ink')}>See how we choose</Link></div>;
}
