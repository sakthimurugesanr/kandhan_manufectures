'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { FiArrowRight, FiHeart, FiPackage } from 'react-icons/fi';
import { bagKey, formatPrice, type Product } from '@/lib/store-data';
import type { ProductSpec } from '@/lib/product-specs';
import { CustomizationForm } from './customization-form';
import { SizeGuide } from './size-guide';
import { useStore } from './store-provider';

export function ProductDetail({ product, spec }: { product: Product; spec: ProductSpec & { description: string } }) {
  const { changeQuantity, setPanel, favorites, toggleFavorite, browse, openBulkOrder } = useStore();
  const [size, setSize] = useState('');
  const saved = favorites.includes(product.id);
  function addToBag(chosenSize: string) {
    if (!chosenSize) return;
    changeQuantity(bagKey(product.id, chosenSize), 1);
    setPanel('bag');
  }
  return (
    <div className="section-inner product-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/" >Home</Link><span>/</span><button onClick={() => browse(product.category)}>{product.category}</button><span>/</span><span>{product.name}</span>
      </nav>
      <div className="product-detail-grid">
        <div className="detail-main-image"><Image src={product.image} alt={product.alt} fill priority sizes="(max-width: 760px) 100vw, 50vw" /></div>
        <div className="detail-purchase">
          <span className="eyebrow"><span className="eyebrow-line" /> {product.category} · {product.audience.join(' / ')}</span>
          <h1>{product.name}</h1>
          <p className="detail-price">{formatPrice(product.price)}</p>
          <p className="detail-description">{spec.description}</p>
          <div className="spec-chips"><span>{spec.gsm}</span><span>{spec.fit} fit</span><span>{spec.fabric}</span></div>
          <fieldset className="size-picker">
            <legend>Select size</legend>
            <div>{product.sizes.map((option) => <button key={option} type="button" aria-pressed={size === option} className={size === option ? 'selected' : ''} onClick={() => setSize(option)}>{option}</button>)}</div>
          </fieldset>
          <a className="size-guide-link" href="#size-guide">View size guide & calculator</a>
          <div className="purchase-actions">
            <button className="primary-button" disabled={!size} onClick={() => addToBag(size)}>Add to bag <FiArrowRight /></button>
            <button className="save-product" aria-label={saved ? 'Remove from favorites' : 'Save to favorites'} aria-pressed={saved} onClick={() => toggleFavorite(product.id)}><FiHeart /></button>
          </div>
          <button type="button" className="bulk-order-button" onClick={() => openBulkOrder(product.id)}><FiPackage /> Bulk orders <FiArrowRight /></button>
          <div className="manufacturer-note"><FiPackage /><span>Manufacturer sourcing & custom production available</span></div>
        </div>
      </div>
      <section className="detail-section">
        <div className="detail-section-heading"><span className="eyebrow">Product information</span><h2>Fabric & manufacturing details</h2></div>
        <p>We manufacture clothing with a focus on fabric sourcing, consistent sizing and careful construction. We can discuss fabric selection and sampling for custom production.</p>
        <dl className="spec-list">
          <div><dt>Fabric</dt><dd>{spec.fabric}</dd></div>
          <div><dt>Fabric weight</dt><dd>{spec.gsm}</dd></div>
          <div><dt>Fit</dt><dd>{spec.fit}</dd></div>
          <div><dt>Construction</dt><dd>{spec.construction}</dd></div>
        </dl>
        <p className="spec-note">These are proposed specifications. Confirm fabric composition and GSM with the manufacturer before ordering.</p>
      </section>
      <SizeGuide spec={spec} onSelect={setSize} onAdd={addToBag} />
      <CustomizationForm product={product} />
    </div>
  );
}
