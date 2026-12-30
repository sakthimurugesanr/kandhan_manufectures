'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { FiArrowRight, FiCheck, FiMinus, FiPlus, FiSearch, FiX } from 'react-icons/fi';
import TextField from '@mui/material/TextField';
import { categories, formatPrice, products, resolveBagItem } from '@/lib/store-data';
import { CheckoutForm } from './checkout-form';
import { BulkOrderForm } from './bulk-order-form';
import { useStore } from './store-provider';

export function StorePanel() {
  const { panel, setPanel, bag, changeQuantity, favorites, toggleFavorite, browse, openProduct, order, bulkProductId } = useStore();
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (panel && !element.open) element.showModal();
    if (!panel && element.open) element.close();
    if (panel === 'search') searchInput.current?.focus();
    else if (panel) heading.current?.focus();
    if (!panel) setQuery('');
    element.scrollTop = 0;
    document.body.classList.toggle('panel-open', Boolean(panel));
    return () => document.body.classList.remove('panel-open');
  }, [panel]);

  const results = products.filter((product) => `${product.name} ${product.category}`.toLowerCase().includes(query.trim().toLowerCase()));
  const bagItems = Object.entries(bag).flatMap(([key, quantity]) => {
    const item = resolveBagItem(key);
    return item ? [{ key, quantity, ...item }] : [];
  });
  const subtotal = bagItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const titles = { search: 'Search clothing', bag: 'Your shopping bag', favorites: 'Saved items', menu: 'Explore categories', checkout: 'Delivery details', confirmation: 'Order confirmation', bulk: 'Bulk order request' };

  return (
    <dialog ref={dialog} className="store-panel" data-panel={panel || undefined} aria-labelledby="panel-title"
      onCancel={(event) => { event.preventDefault(); setPanel(null); }}
      onClick={(event) => { if (event.target === event.currentTarget) setPanel(null); }}>
      {panel && <div className="panel-content">
        <div className="panel-heading">
          <h2 id="panel-title" ref={heading} tabIndex={-1}>{titles[panel]}</h2>
          <button className="icon-button" aria-label="Close panel" onClick={() => setPanel(null)}><FiX /></button>
        </div>
        <div className="panel-body">
          {panel === 'menu' && <nav className="panel-menu" aria-label="Mobile navigation">
            <button onClick={() => browse()}>Shop all</button>
            {categories.map((category) => <button key={category.name} onClick={() => browse(category.name)}>{category.name}</button>)}
            <button onClick={() => setPanel('favorites')}>Saved items</button>
          </nav>}
          {panel === 'search' && <>
            <div className="search-field"><FiSearch aria-hidden="true" /><TextField name="search" inputRef={searchInput} value={query} onChange={(event) => setQuery(event.target.value)} label="Search products" placeholder="Hoodies, tees, jerseys…" size="small" fullWidth /></div>
            <p className="panel-label">{query ? 'Search results' : 'Browse clothing'}</p>
            {results.length === 0 && <p className="panel-muted">No items found. Try another search.</p>}
            {results.map((product) => <button className="panel-item" key={product.id} onClick={() => openProduct(product.id)}>
              <span className="panel-thumb"><Image src={product.image} alt="" fill sizes="72px" className="cover-image" /></span>
              <span><strong>{product.name}</strong><small>{formatPrice(product.price)}</small></span>
            </button>)}
          </>}
          {panel === 'favorites' && <>
            {favorites.length === 0 && <p className="panel-muted">Save clothing using the heart on any product card.</p>}
            {products.filter((product) => favorites.includes(product.id)).map((product) => <div className="panel-item" key={product.id}>
              <button className="item-main" onClick={() => openProduct(product.id)}>
                <span className="panel-thumb"><Image src={product.image} alt="" fill sizes="72px" className="cover-image" /></span>
                <span><strong>{product.name}</strong><small>{formatPrice(product.price)}</small></span>
              </button>
              <button className="remove-link" onClick={() => toggleFavorite(product.id)}>Remove</button>
            </div>)}
          </>}
          {panel === 'bag' && <>
            {!bagItems.length && <><p className="panel-muted">Your bag is empty.</p><button className="primary-button" onClick={() => browse()}>Shop clothing <FiArrowRight /></button></>}
            {bagItems.map(({ key, product, size, quantity }) => <div className="panel-item" key={key}>
              <span className="panel-thumb"><Image src={product.image} alt="" fill sizes="72px" className="cover-image" /></span>
              <div className="bag-item-info"><strong>{product.name}</strong><small>Size {size} · {formatPrice(product.price)}</small>
                <div className="quantity-control">
                  <button aria-label={`Remove one ${product.name}`} onClick={() => changeQuantity(key, -1)}><FiMinus /></button>
                  <span>{quantity}</span>
                  <button aria-label={`Add one ${product.name}`} onClick={() => changeQuantity(key, 1)}><FiPlus /></button>
                </div>
              </div>
            </div>)}
            {bagItems.length > 0 && <>
              <div className="bag-total"><strong>Subtotal</strong><strong>{formatPrice(subtotal)}</strong></div>
              <button className="primary-button checkout-button" onClick={() => setPanel('checkout')}>Continue to checkout <FiArrowRight /></button>
            </>}
          </>}
          {panel === 'checkout' && <CheckoutForm />}
          {panel === 'bulk' && products.find((product) => product.id === bulkProductId) && <BulkOrderForm key={bulkProductId} product={products.find((product) => product.id === bulkProductId)!} />}
          {panel === 'confirmation' && order && <div className="order-confirmation" role="status">
            <span className="confirmation-icon"><FiCheck /></span>
            <h3>Order placed</h3>
            <p>Your cash-on-delivery order has been confirmed.</p>
            <div className="order-summary"><strong>{order.number}</strong>
              {Object.entries(order.items).map(([key, quantity]) => {
                const item = resolveBagItem(key);
                return item && <p key={key}>{item.product.name} · {item.size} × {quantity}</p>;
              })}
              <strong>Total {formatPrice(order.total)}</strong>
            </div>
            <button className="primary-button" onClick={() => browse()}>Continue shopping <FiArrowRight /></button>
          </div>}
        </div>
      </div>}
    </dialog>
  );
}
