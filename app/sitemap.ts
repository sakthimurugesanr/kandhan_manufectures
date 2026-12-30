import type { MetadataRoute } from 'next';
import { products } from '@/lib/store-data';
import { siteLink } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteLink('/') },
    ...products.map((product) => ({ url: siteLink('/products/' + product.id) })),
  ];
}
