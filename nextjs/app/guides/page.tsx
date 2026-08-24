import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Check, Ruler } from 'lucide-react';
import { RevealOnScroll } from '@/components/animations/RevealOnScroll';
import { buttonVariants } from '@/components/ui/Button';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata('Practical organization guides', 'Measure storage spaces and build room routines with three concise guides.', '/guides');

const guides = [
  {
    id: 'measure-a-cabinet', title: 'Measure a cabinet before you buy another bin', time: '4 min read', href: '/shop?cat=kitchen', link: 'Shop Kitchen & Pantry',
    intro: 'A bin only saves space when the door still closes and your hand can reach what is inside.',
    measures: ['Inside width at the narrowest point', 'Usable depth with hinges and pipes allowed for', 'Clear height below each shelf'],
    steps: ['Empty the shelf and measure the opening—not the outside of the cabinet.', 'Subtract at least half an inch from width and depth for a workable lift-out gap.', 'Mark the maximum dimensions in your phone before opening a product page.'],
  },
  {
    id: 'bathroom-reset', title: 'The 20-minute bathroom reset', time: '5 min read', href: '/shop?cat=bathroom', link: 'Shop Bathroom Storage',
    intro: 'Use one short reset to separate daily-use items from backups and products that have expired.',
    measures: ['Vanity drawer height and full extension depth', 'Distance from sink trap to cabinet wall', 'Shower shelf width without blocking controls'],
    steps: ['Set a 20-minute timer and put every counter item into one temporary tray.', 'Return only daily items; group backups by use and note expired products for disposal.', 'Choose organizers only for the groups that still lack a defined place.'],
  },
  {
    id: 'garage-drop-zone', title: 'Build a garage drop zone that stays usable', time: '6 min read', href: '/shop?cat=garage', link: 'Shop Garage & Utility',
    intro: 'A useful landing area protects the walking path and makes frequently used gear easy to return.',
    measures: ['Clear wall width away from vehicle doors', 'Reach height for every household member', 'Floor clearance needed for bins and cleaning'],
    steps: ['Mark a no-storage walking lane before placing a shelf or hook.', 'Assign waist-to-eye-level space to the items used each week.', 'Label broad zones and leave one open section for changing seasonal gear.'],
  },
];

export default function GuidesPage() {
  return <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6"><RevealOnScroll><p className="section-kicker">Guides</p><h1 className="max-w-3xl text-5xl font-semibold tracking-[-.055em]">Small measurements that prevent bigger clutter.</h1><p className="mt-5 max-w-2xl text-base leading-7 text-muted">Three practical routines for deciding what fits, what stays, and where it should return.</p></RevealOnScroll><div className="mt-16 space-y-10">{guides.map((guide, index) => <RevealOnScroll key={guide.id} delay={index * .04}><article id={guide.id} className="scroll-mt-28 border-t border-border pt-8"><div className="grid gap-8 md:grid-cols-[.75fr_1.25fr]"><div><p className="text-xs font-semibold uppercase tracking-[.16em] text-primary">{guide.time}</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.04em]">{guide.title}</h2><p className="mt-4 text-sm leading-6 text-muted">{guide.intro}</p></div><div className="grid gap-6 sm:grid-cols-2"><div className="bg-surface p-5"><h3 className="flex items-center gap-2 text-sm font-semibold"><Ruler size={17} aria-hidden="true" /> Measure</h3><ul className="mt-4 space-y-3 text-sm leading-6 text-muted">{guide.measures.map((item) => <li key={item}>{item}</li>)}</ul></div><div className="bg-elevated p-5 ring-1 ring-border"><h3 className="text-sm font-semibold">Do this next</h3><ol className="mt-4 space-y-3 text-sm leading-6 text-muted">{guide.steps.map((item) => <li key={item} className="flex gap-2"><Check size={15} className="mt-1 shrink-0 text-accent" aria-hidden="true" /><span>{item}</span></li>)}</ol></div></div></div><Link href={guide.href} className={`${buttonVariants({ variant: 'outline' })} mt-7`}>{guide.link} <ArrowRight size={16} aria-hidden="true" /></Link></article></RevealOnScroll>)}</div></div>;
}
