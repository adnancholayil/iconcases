'use client';

import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import ProductCard from '@/components/ui/ProductCard';
import Pagination from '@/components/ui/Pagination';

export default function CollectionProductsClient({ products = [], collectionName }) {
  const [isDesktop, setIsDesktop] = useState(true);
  const [page, setPage] = useState(1);
  const sectionRef = useRef(null);

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 1024);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Strictly 3 rows per page: 4 cols × 3 = 12 desktop, 2 cols × 3 = 6 mobile/tablet
  const pageSize = isDesktop ? 12 : 6;
  const totalPages = Math.max(1, Math.ceil(products.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const visible = products.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    if (sectionRef.current) {
      const top = sectionRef.current.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  };

  if (products.length === 0) {
    return (
      <div className="rounded-2xl bg-surface-soft p-12 sm:p-14 text-center">
        <p className="font-serif text-[28px] sm:text-[30px] text-[#111311] mb-2">
          New silhouettes arriving soon
        </p>
        <Link
          href="/shop"
          className="inline-block mt-3 px-6 py-2.5 rounded-full bg-forest text-white text-sm font-medium"
        >
          Browse All Products
        </Link>
      </div>
    );
  }

  return (
    <div ref={sectionRef}>
      <div className="flex items-center justify-between mb-6 sm:mb-8">
        <p className="text-xs sm:text-sm text-[#6b6e6a]">
          {products.length} case{products.length === 1 ? '' : 's'} in{' '}
          <span className="text-[#111311] font-medium">{collectionName}</span>
        </p>
        {totalPages > 1 && (
          <p className="text-[11px] text-[#7c807a] tabular-nums">
            Page {safePage} of {totalPages}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        {visible.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>

      <Pagination
        currentPage={safePage}
        totalPages={totalPages}
        totalItems={products.length}
        pageSize={pageSize}
        onPageChange={handlePageChange}
      />
    </div>
  );
}
