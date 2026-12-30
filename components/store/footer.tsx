'use client';

import Link from 'next/link';
import { FaInstagram, FaWhatsapp } from 'react-icons/fa6';
import { FiPhone } from 'react-icons/fi';
import { categories } from '@/lib/store-data';
import { contact } from '@/lib/contact';
import { Brand } from './brand';
import { useStore } from './store-provider';

export function Footer() {
  const { browse, resetBrowse } = useStore();
  return (
    <footer className="footer">
      <div className="section-inner">
        <div className="footer-main">
          <div className="footer-brand">
            <Link href="/#top" className="brand-link footer-logo" onClick={resetBrowse}><Brand /></Link>
            <p>Custom apparel, sportswear and school uniforms from Kandhan Manufacturing.</p>
          </div>
          <div className="footer-links">
            <h2>Explore</h2>
            {categories.map((category) => <button key={category.name} onClick={() => browse(category.name)}>{category.name}</button>)}
            <Link href="/#fabrics">Fabric options</Link>
          </div>
          <div className="footer-contact">
            <h2>Contact Kandhan</h2>
            <a href={contact.call}><FiPhone /> {contact.phone}</a>
            <a href={contact.whatsapp} target="_blank" rel="noreferrer"><FaWhatsapp /> WhatsApp</a>
            <a href={contact.instagram} target="_blank" rel="noreferrer"><FaInstagram /> Instagram</a>
            <Link href="/#request">Send a requirement</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
