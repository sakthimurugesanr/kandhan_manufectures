# Kandhan Manufacturing

A responsive clothing storefront built with Next.js, React, TypeScript, Tailwind CSS, MUI, React Icons and a reusable shadcn/ui-style button.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Storefront

- Rounded hero banner with rotating manufacturing messages and new arrivals
- Categories in order — Hoodies, Round Neck, Polo T-Shirts, Trousers, Track Pants, Oversized T-Shirts, School Uniforms and Jerseys
- Product search, favorites, size selection and shopping bag
- Dedicated product pages with fabric/GSM details, a size calculator, customization requests and related products
- Cash-on-delivery checkout with delivery fields and order confirmation
- Responsive navigation and layouts

Edit the catalog, prices, sizes and category order in `lib/store-data.ts`. Product images come from `public/Cloths-Assets/`. The trousers and track pants currently share the supplied pants image. Replace it with a separate trousers photo when available.

The bag and favorites are stored in the browser. Confirmed orders are saved server-side to `data/orders.jsonl` by default. Each line contains an order number, items, server-calculated total, delivery details, timestamp, payment method and status. Set `ORDER_DATA_DIR` to use a different private, writable directory. This file contains personal information and is excluded from Git.

The file store is intended for a single Node.js server. For production or multiple instances, use a managed database, access controls, backups, retention rules and request rate limiting. Prices and sizes are sample values. The newsletter saves an email locally for preview only.

Customization requests are saved to `data/customizations.jsonl` in the same private data directory. Edit fabric specifications, size charts and related-category rules in `lib/product-specs.ts`. The supplied GSM ranges and measurements are proposed values and should be verified against actual production specifications.

Each product page also offers a bulk order request drawer. Requests are saved to `data/bulk-orders.jsonl` with the selected product, contact details, quantities, size breakdown and delivery requirements. Review this private file for follow-up.

The homepage enquiry form saves requests to `data/requests.jsonl` in the same private directory. Review this file to follow up with customers. Contact links are configured in `lib/contact.ts`. The WhatsApp and call links use the India country code (+91). Set `NEXT_PUBLIC_SITE_URL` to the deployed site URL for social metadata.


The logo and banner are in `public/logo` and `public/banner`. Optimized WebP copies are used for the banner and catalog. Plus Jakarta Sans is served locally as variable WOFF2 files, with its license in `public/fonts`.

Set `NEXT_PUBLIC_SITE_URL` to the public production origin before building. Canonical URLs, social metadata, product structured data, the sitemap and robots file use this value. The default is localhost for development.

## Checks

```bash
npm run typecheck
npm run lint
npm run build
```

For a browser smoke test, run `npm run build` followed by `npm run test:smoke`. Chrome, Edge or Chromium must be installed. Set `CHROME_PATH` if the executable is not detected automatically. The test uses a temporary order directory.
