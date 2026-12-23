import { Suspense } from 'react';
import AccessoriesCatalog from '@/components/shop/AccessoriesCatalog';
import { BRAND_NAME, DEFAULT_OG_IMAGE, absoluteUrl } from '@/lib/seo';

export const metadata = {
  title: 'Smart Gadgets & Tech Accessories',
  description:
    'Explore smart watches, titanium smart rings, slim MagSafe power banks, wireless ANC earbuds, and 65W dual GaN chargers crafted for everyday carry.',
  keywords: [
    'smart watch India',
    'titanium smart ring',
    'MagSafe power bank 10000mAh',
    'wireless ANC earbuds',
    '65W GaN charger India',
    'everyday carry tech accessories',
    BRAND_NAME,
  ],
  alternates: { canonical: '/accessories' },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: absoluteUrl('/accessories'),
    siteName: BRAND_NAME,
    title: `Smart Gadgets & Tech Accessories | ${BRAND_NAME}`,
    description:
      'Smart watches, titanium smart rings, MagSafe power banks, ANC earbuds, and GaN chargers.',
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: 'Icon Tech Accessories' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `Smart Gadgets & Tech Accessories | ${BRAND_NAME}`,
    description:
      'Smart watches, titanium smart rings, MagSafe power banks, ANC earbuds, and GaN chargers.',
    images: [DEFAULT_OG_IMAGE],
  },
};

export default function AccessoriesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-8 pt-32 pb-20 text-sm text-[#6b6e6a]">
          Loading accessories...
        </div>
      }
    >
      <AccessoriesCatalog />
    </Suspense>
  );
}
