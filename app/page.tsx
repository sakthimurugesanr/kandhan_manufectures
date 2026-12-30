import { Hero } from '@/components/store/hero';
import { Arrivals } from '@/components/store/arrivals';
import { Categories } from '@/components/store/categories';
import { ManufacturingProcess } from '@/components/store/manufacturing-process';
import { EnquirySection } from '@/components/store/enquiry-section';
import { FAQ } from '@/components/store/faq';
import { ManufacturingHighlights } from '@/components/store/manufacturing-highlights';
import type { Metadata } from 'next';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default function Home() {
  return (
    <main id="main-content">
      <Hero />
      <Arrivals />
      <ManufacturingHighlights />
      <Categories />
      <ManufacturingProcess />
      <EnquirySection />
      <FAQ />
    </main>
  );
}
