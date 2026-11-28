import type { MetadataRoute } from 'next';
import { cases } from '@/lib/content/cases';
import { SITE } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/cases', '/methodology', '/about', '/disclaimer'].map((p) => ({
    url: `${SITE.url}${p}`,
    changeFrequency: 'monthly' as const,
    priority: p === '' ? 1 : 0.7,
  }));
  const casePages = cases.map((c) => ({ url: `${SITE.url}/cases/${c.id}`, changeFrequency: 'monthly' as const, priority: 0.8 }));
  return [...pages, ...casePages];
}
