import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';

export const siteUrl = siteConfig.url;

export function absoluteUrl(path = '/') {
  return new URL(path, siteUrl).toString();
}

export function pageMetadata(
  title: string,
  description: string,
  path: string,
  options: { noIndex?: boolean; image?: string } = {},
): Metadata {
  const canonical = absoluteUrl(path);
  return {
    title,
    description,
    alternates: { canonical },
    robots: options.noIndex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: 'website',
      title,
      description,
      url: canonical,
      images: options.image ? [{ url: options.image }] : undefined,
    },
  };
}
