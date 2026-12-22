import { Suspense } from 'react';
import AccessoriesCatalog from '@/components/shop/AccessoriesCatalog';

export const metadata = {
  title: 'Gadgets & Accessories — Icon',
  description:
    'Explore smart watches, titanium smart rings, MagSafe power banks, ANC earbuds, GaN chargers, and everyday carry tech.',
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
