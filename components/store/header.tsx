'use client';

import { FiHeart, FiMenu, FiSearch, FiShoppingBag, FiPackage, FiPhone } from 'react-icons/fi';
import { FaInstagram, FaWhatsapp } from 'react-icons/fa6';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { categories } from '@/lib/store-data';
import { contact } from '@/lib/contact';
import { Brand } from './brand';
import { useStore } from './store-provider';

export function Header() {
  const { browse, resetBrowse, category, setPanel, bag, favorites } = useStore();
  const pathname = usePathname();
  const [anchor, setAnchor] = useState('');
  useEffect(() => {
    const update = () => setAnchor(window.location.hash);
    update();
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, [pathname]);
  function browseCategory(next?: typeof category) {
    setAnchor('');
    browse(next);
  }
  const count = Object.values(bag).reduce((sum, quantity) => sum + quantity, 0);

  return (
    <header className="site-header">
      <div className="announcement">
        <span><FiPackage aria-hidden="true" /> Apparel manufacturing & bulk orders</span>
        <div className="announcement-links">
          <a href={contact.call}><FiPhone /> {contact.phone}</a>
          <a href={contact.whatsapp} target="_blank" rel="noreferrer" aria-label="WhatsApp"><FaWhatsapp /></a>
          <a href={contact.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><FaInstagram /></a>
        </div>
      </div>
      <div className="nav-shell">
        <button className="icon-button mobile-menu" aria-label="Open navigation menu" onClick={() => setPanel('menu')}><FiMenu /></button>
        <Link className="brand-link" href="/#top" onClick={() => { setAnchor(''); resetBrowse(); }} aria-label="Kandhan Manufacturing home"><Brand /></Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <button className={`nav-link ${!category && anchor !== '#categories' && anchor !== '#request' ? 'active' : ''}`} onClick={() => browseCategory()}>Shop all</button>
          {categories.filter((item) => ['Hoodies', 'Polo T-Shirts', 'School Uniforms', 'Jerseys'].includes(item.name)).map((item) => <button className={`nav-link ${category === item.name && anchor !== '#categories' && anchor !== '#request' ? 'active' : ''}`} key={item.name} onClick={() => browseCategory(item.name)}>{item.name}</button>)}
          <Link className={`nav-link ${anchor === '#categories' ? 'active' : ''}`} href="/#categories" onClick={() => setAnchor('#categories')}>Categories</Link>
          <Link className={`nav-link ${anchor === '#request' ? 'active' : ''}`} href="/#request" onClick={() => setAnchor('#request')}>Enquire</Link>
        </nav>
        <div className="nav-actions">
          <button type="button" className="icon-button header-search" aria-label="Search" onClick={() => setPanel('search')}><FiSearch aria-hidden="true" focusable="false" /></button>
          <button className="icon-button favorites-action" aria-label={`Favorites, ${favorites.length} items`} onClick={() => setPanel('favorites')}><FiHeart />{favorites.length > 0 && <span className="tiny-dot" />}</button>
          <button type="button" className="icon-button bag-action" aria-label={`Shopping bag, ${count} items`} onClick={() => setPanel('bag')}><FiShoppingBag aria-hidden="true" focusable="false" />{count > 0 && <span className="tiny-dot" />}</button>
        </div>
      </div>
    </header>
  );
}
