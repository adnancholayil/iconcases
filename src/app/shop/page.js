import { Suspense } from 'react';
import ShopCatalog from '@/components/shop/ShopCatalog';
import { BRAND_NAME, DEFAULT_OG_IMAGE, absoluteUrl } from '@/lib/seo';

export const metadata = {
  title: 'Shop All Mobile Cases',
  description:
    'Explore precision-crafted Italian leather, N52 MagSafe, 600D aramid armor, and anti-yellowing clear mobile cases for iPhone, Samsung Galaxy, and Pixel.',
  keywords: [
    'buy mobile cases online India',
    'iPhone 16 Pro Max case',
    'MagSafe leather case',
    'aramid fiber case',
    'Samsung S25 Ultra case',
    'Pixel 9 Pro case',
    BRAND_NAME,
  ],
  alternates: { canonical: '/shop' },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: absoluteUrl('/shop'),
    siteName: BRAND_NAME,
    title: `Shop All Mobile Cases | ${BRAND_NAME}`,
    description:
      'Explore precision-crafted leather, MagSafe, aramid armor, and clear mobile cases.',
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: 'Icon Mobile Cases' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `Shop All Mobile Cases | ${BRAND_NAME}`,
    description:
      'Explore precision-crafted leather, MagSafe, aramid armor, and clear mobile cases.',
    images: [DEFAULT_OG_IMAGE],
  },
};

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-8 pt-32 pb-20 text-sm text-[#6b6e6a]">
          Loading catalog...
        </div>
      }
    >
      <ShopCatalog />
    </Suspense>
  );
}
