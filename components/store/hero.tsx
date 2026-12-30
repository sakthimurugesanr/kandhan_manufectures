'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { FiArrowRight } from 'react-icons/fi';

const messages = [
  { title: 'Custom apparel for your business.', description: 'From fabric selection to finished garments.' },
  { title: 'Bulk clothing for your brand.', description: 'Discuss fabric, fit and branding with our team.' },
  { title: 'Your designs, ready for production.', description: 'Review a sample before approving your bulk order.' },
];

export function Hero() {
  const [message, setMessage] = useState(0);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer: number | undefined;
    const update = () => {
      window.clearInterval(timer);
      if (!preference.matches) timer = window.setInterval(() => {
        if (!document.hidden) setMessage((current) => (current + 1) % messages.length);
      }, 6000);
    };
    update();
    preference.addEventListener('change', update);
    return () => {
      window.clearInterval(timer);
      preference.removeEventListener('change', update);
    };
  }, []);

  return (
    <section className="banner-hero" aria-labelledby="hero-title">
      <div className="banner-stage">
        <Image src="/banner/wt-banner.webp" alt="" fill priority unoptimized className="banner-art" />
        <div className="banner-shade" aria-hidden="true" />
        <div className="banner-copy">
          <p className="banner-kicker">Kandhan Manufacturing</p>
          <h1 id="hero-title" aria-label="Custom apparel for your business">
            {messages.map((item, index) => <span key={item.title} aria-hidden="true" className={index === message ? 'is-active' : ''}>{item.title}</span>)}
          </h1>
          <div className="banner-message" aria-live="off">
            {messages.map((item, index) => <p key={item.description} aria-hidden={index !== message}
              className={`banner-message-text ${index === message ? 'is-active' : ''}`}>{item.description}</p>)}
          </div>
          <Link href="#request" className="primary-button">Discuss your project <FiArrowRight aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  );
}
