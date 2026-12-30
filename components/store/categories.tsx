'use client';

import Image from 'next/image';
import { FiArrowUpRight } from 'react-icons/fi';
import { categories } from '@/lib/store-data';
import { useStore } from './store-provider';

export function Categories() {
  const { browse } = useStore();
  return (
    <section id="categories" className="section categories">
      <div className="section-inner">
        <div className="section-heading">
          <div>
            <h2>Shop by category</h2>
          </div>
        </div>
        <div className="category-grid">
          {categories.map((category) => (
            <button className="category-card" key={category.name} onClick={() => browse(category.name)}>
              <span className="category-photo">
                <Image src={category.image} alt={category.alt} fill sizes="(max-width: 600px) 100vw, 33vw" className="cover-image" />
              </span>
              <span className="category-caption">
                <span><span className="category-name">{category.name}</span><span className="category-description">{category.description}</span></span>
                <span className="round-button" aria-hidden="true"><FiArrowUpRight /></span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
