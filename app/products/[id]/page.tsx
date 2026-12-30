import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductDetail } from '@/components/store/product-detail';
import { ProductCard } from '@/components/store/product-card';
import { getProductSpec, getRelatedProducts } from '@/lib/product-specs';
import { products } from '@/lib/store-data';
import { siteLink } from '@/lib/site';

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return products.map((product) => ({ id: product.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = products.find((item) => item.id === id);
  if (!product) return { title: 'Product not found' };
  const description = getProductSpec(product).description;
  return {
    title: product.name, description,
    alternates: { canonical: '/products/' + product.id },
    openGraph: { title: product.name, description, images: [{ url: product.image, alt: product.alt }] },
  };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const product = products.find((item) => item.id === id);
  if (!product) notFound();
  const related = getRelatedProducts(product, products);
  return (
    <main id="main-content">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        '@context': 'https://schema.org', '@type': 'Product', name: product.name,
        description: getProductSpec(product).description, image: siteLink(product.image),
        category: product.category, url: siteLink('/products/' + product.id),
        brand: { '@type': 'Brand', name: 'Kandhan Manufacturing' },
        offers: { '@type': 'Offer', priceCurrency: 'INR', price: product.price, url: siteLink('/products/' + product.id) },
      }).replace(/</g, '\\u003c') }} />
      <ProductDetail product={product} spec={getProductSpec(product)} />
      <section className="section arrivals related-products">
        <div className="section-inner">
          <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> More to explore</div><h2>Related products</h2></div></div>
          <div className="product-grid">{related.map((item) => <ProductCard key={item.id} product={item} />)}</div>
        </div>
      </section>
    </main>
  );
}
