import Link from 'next/link';
import { SearchX } from 'lucide-react';
import { buttonVariants } from '@/components/ui/Button';

export default function NotFound() { return <div className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-4 py-20 text-center"><SearchX size={34} className="text-primary" aria-hidden="true" /><p className="mt-6 text-xs font-semibold uppercase tracking-[.16em] text-primary">404</p><h1 className="mt-3 text-4xl font-semibold tracking-[-.045em]">This space is not in the plan.</h1><p className="mt-4 max-w-md text-sm leading-6 text-muted">The page or product may have moved. Return to the complete room-by-room catalog.</p><Link href="/shop" className={`${buttonVariants()} mt-7`}>Browse all products</Link></div>; }
