'use client';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/Button';
export default function ProductError() { return <div className="mx-auto max-w-2xl px-4 py-24 text-center"><h1 className="text-3xl font-semibold">This product could not be displayed.</h1><p className="mt-3 text-sm text-muted">Return to the catalog and choose another listing.</p><Link href="/shop" className={`${buttonVariants()} mt-6`}>Back to shop</Link></div>; }
