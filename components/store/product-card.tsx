'use client';

import Image from 'next/image';
import Link from 'next/link';
import { FiHeart, FiPlus } from 'react-icons/fi';
import { formatPrice, type Product } from '@/lib/store-data';
import { useStore } from './store-provider';

export function ProductCard({ product, isNew = false }: { product: Product; isNew?: boolean }) {
  const { favorites, toggleFavorite, openProduct } = useStore();
  const saved = favorites.includes(product.id);
  return (
    <article className="product-card">
      <div className="product-photo">
        <Link className="photo-link" aria-label={`View ${product.name}`} href={`/products/${product.id}`}>
          <Image src={product.image} alt={product.alt} fill sizes="(max-width: 600px) 50vw, (max-width: 900px) 50vw, 25vw" className="cover-image" />
        </Link>
        {isNew && <span className="product-badge">New</span>}
        <button className={`photo-action favorite-button ${saved ? 'is-saved' : ''}`} aria-label={`${saved ? 'Remove from' : 'Add to'} favorites: ${product.name}`} aria-pressed={saved} onClick={() => toggleFavorite(product.id)}><FiHeart /></button>
        <button className="photo-action add-button" aria-label={`Choose size for ${product.name}`} onClick={() => openProduct(product.id)}><FiPlus /></button>
      </div>
      <div className="product-info">
        <div className="product-title-row">
          <Link className="product-name" href={`/products/${product.id}`}>{product.name}</Link>
          <span className="price">{formatPrice(product.price)}</span>
        </div>
        <span className="product-category">{product.category}</span>
      </div>
    </article>
  );
}
