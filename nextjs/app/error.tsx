'use client';
import { Button } from '@/components/ui/Button';
export default function GlobalError({ reset }: { reset: () => void }) { return <div className="mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center px-4 text-center"><h1 className="text-3xl font-semibold">This page did not finish loading.</h1><p className="mt-3 text-sm text-muted">Try the request once more.</p><Button onClick={reset} className="mt-6">Try again</Button></div>; }
