'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import { FiArrowRight } from 'react-icons/fi';
import { audiences, products, productsForAudience, type Audience } from '@/lib/store-data';
import { ProductCard } from './product-card';
import { useStore } from './store-provider';
import './audience-selector.css';

export function Arrivals() {
  const { category, expanded, browse, resetBrowse } = useStore();
  const [audience, setAudience] = useState<Audience>('Men');
  const [showAll, setShowAll] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const collection = productsForAudience(audience);
  const visible = category
    ? products.filter((product) => product.category === category)
    : expanded ? products : showAll ? collection : collection.slice(0, 4);
  const browsingCatalog = Boolean(category || expanded);

  function selectAudience(next: Audience) {
    if (browsingCatalog) resetBrowse();
    setAudience(next);
    setShowAll(true);
  }

  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    if (event.key === 'ArrowRight') next = (index + 1) % audiences.length;
    else if (event.key === 'ArrowLeft') next = (index + audiences.length - 1) % audiences.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = audiences.length - 1;
    else return;
    event.preventDefault();
    selectAudience(audiences[next]);
    tabs.current[next]?.focus();
  }

  return (
    <section id="arrivals" className="section arrivals">
      <div className="section-inner">
        <div className="section-heading">
          <div><h2>{category || (expanded ? 'Shop all pieces' : 'New arrivals')}</h2></div>
          {category ? (
            <button className="arrival-button" onClick={() => browse()}>View all pieces <span><FiArrowRight aria-hidden="true" /></span></button>
          ) : !expanded && !showAll ? (
            <button className="arrival-button" onClick={() => setShowAll(true)}>View all arrivals <span><FiArrowRight aria-hidden="true" /></span></button>
          ) : null}
        </div>
        {!browsingCatalog && (
          <div className="audience-tabs" role="tablist" aria-label="Shop by collection">
            {audiences.map((item, index) => (
              <button key={item} ref={(element) => { tabs.current[index] = element; }}
                type="button" role="tab" id={`audience-tab-${item}`}
                aria-selected={audience === item} aria-controls="audience-products"
                tabIndex={audience === item ? 0 : -1}
                onClick={() => selectAudience(item)} onKeyDown={(event) => handleTabKey(event, index)}>
                {item}
              </button>
            ))}
          </div>
        )}
        <div id="audience-products" role={!browsingCatalog ? 'tabpanel' : undefined}
          aria-labelledby={!browsingCatalog ? `audience-tab-${audience}` : undefined}>
          <div className="product-grid">
            {visible.map((product, index) => <ProductCard key={product.id} product={product} isNew={!browsingCatalog && index < 2} />)}
          </div>
        </div>
      </div>
    </section>
  );
}
