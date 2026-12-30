import type { MetadataRoute } from 'next';
import { siteLink, siteUrl } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: siteLink('/sitemap.xml'),
    host: siteUrl.origin,
  };
}
