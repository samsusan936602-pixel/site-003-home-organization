'use client';
import { Button } from '@/components/ui/Button';
export default function ErrorPage({ reset }: { reset: () => void }) { return <div className="mx-auto max-w-3xl px-4 py-24 text-center"><h1 className="text-3xl font-semibold">The shop needs another try.</h1><p className="mt-3 text-muted">The catalog did not finish loading.</p><Button onClick={reset} className="mt-6">Try again</Button></div>; }
