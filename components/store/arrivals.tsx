'use client';

import { FiArrowRight } from 'react-icons/fi';
import { products } from '@/lib/store-data';
import { ProductCard } from './product-card';
import { useStore } from './store-provider';

export function Arrivals() {
  const { category, expanded, browse } = useStore();
  const visible = category ? products.filter((product) => product.category === category) : expanded ? products : products.slice(0, 4);
  return (
    <section id="arrivals" className="section arrivals">
      <div className="section-inner">
        <div className="section-heading">
          <div>
            <h2>{category || (expanded ? 'Shop all pieces' : 'New arrivals')}</h2>
          </div>
          {(!expanded || category) && <button className="arrival-button" onClick={() => browse()}>{category ? 'View all pieces' : 'View all arrivals'} <span><FiArrowRight aria-hidden="true" /></span></button>}
        </div>
        <div className="product-grid">
          {visible.map((product, index) => <ProductCard key={product.id} product={product} isNew={!expanded && index < 2} />)}
        </div>
      </div>
    </section>
  );
}
