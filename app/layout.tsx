import type { Metadata } from 'next';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';
import { Providers } from './providers';
import { StoreProvider } from '@/components/store/store-provider';
import { StorePanel } from '@/components/store/store-panel';
import { Header } from '@/components/store/header';
import { Footer } from '@/components/store/footer';
import { siteUrl } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: 'Kandhan Manufacturing | Custom Apparel & Bulk Clothing', template: '%s | Kandhan Manufacturing' },
  description: 'Explore custom apparel, sportswear and school uniforms from Kandhan Manufacturing. Request a sample or discuss your bulk clothing requirements.',
  openGraph: {
    title: 'Kandhan Manufacturing',
    description: 'Custom apparel manufacturing, sampling and bulk clothing.',
    images: [{ url: '/banner/social-preview.jpg', width: 1200, height: 630, alt: 'Kandhan Manufacturing custom bulk apparel' }],
  },
  icons: { icon: [{ url: '/logo/kandhan-icon.png', type: 'image/png', sizes: '64x64' }], apple: '/logo/apple-touch-icon.png' },
  twitter: { card: 'summary_large_image', title: 'Kandhan Manufacturing', description: 'Custom apparel and bulk clothing manufacturing.', images: ['/banner/social-preview.jpg'] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <AppRouterCacheProvider>
          <Providers>
            <StoreProvider>
              <div id="top">
                <a className="skip-link" href="#main-content">Skip to content</a>
                <Header />
                {children}
                <Footer />
                <StorePanel />
              </div>
            </StoreProvider>
          </Providers>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
