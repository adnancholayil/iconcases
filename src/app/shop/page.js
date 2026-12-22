import { Suspense } from 'react';
import ShopCatalog from '@/components/shop/ShopCatalog';

export const metadata = {
  title: 'Shop Cases — Icon',
  description: 'Explore precision-crafted leather, MagSafe, aramid armor, and clear mobile cases.',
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
