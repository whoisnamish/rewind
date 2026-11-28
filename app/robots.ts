import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return {
    // Share pages are personal results, and My Record is per-browser: no value in indexing either.
    rules: { userAgent: '*', allow: '/', disallow: ['/share/', '/record'] },
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
