import { Hero } from '@/components/store/hero';
import { Arrivals } from '@/components/store/arrivals';
import { Categories } from '@/components/store/categories';
import { ManufacturingProcess } from '@/components/store/manufacturing-process';
import { EnquirySection } from '@/components/store/enquiry-section';
import { FAQ } from '@/components/store/faq';
import { ManufacturingHighlights } from '@/components/store/manufacturing-highlights';
import type { Metadata } from 'next';
import Tarrow from '@/components/Tarrow';
import { FabricTicker } from '@/components/store/fabric-ticker';
import { FabricGallery } from '@/components/store/fabric-gallery';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default function Home() {
  return (
    <main id="main-content">
      <Hero />
      <FabricTicker />
      <Arrivals />
      <ManufacturingHighlights />
      <Tarrow/>
      <Categories />
      <FabricGallery />
      <ManufacturingProcess />
      <EnquirySection />
      <FAQ />
    </main>
  );
}
