'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchProductsBySlugs } from '@/lib/api';
import { getRecentlyViewed } from '@/lib/storage';
import { formatPrice } from '@/lib/format';

export default function RecentlyViewed({ excludeSlug = '', heading = 'Recently viewed' }) {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const saved = getRecentlyViewed().filter((s) => s && s !== excludeSlug).slice(0, 4);
    if (saved.length === 0) {
      setProducts([]);
      return;
    }

    let active = true;
    fetchProductsBySlugs(saved)
      .then((res) => {
        if (!active) return;
        const map = new Map((res.data || []).map((p) => [p.slug, p]));
        const ordered = saved.map((s) => map.get(s)).filter(Boolean);
        setProducts(ordered);
      })
      .catch(() => {
        if (active) setProducts([]);
      });

    return () => {
      active = false;
    };
  }, [excludeSlug]);

  if (products.length === 0) return null;

  return (
    <section className="py-12 sm:py-16 bg-white border-t border-surface-border/70">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
        <div className="flex items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <p className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#7c807a] mb-1.5">
              CONTINUE BROWSING
            </p>
            <h2 className="font-serif text-[30px] sm:text-[38px] leading-tight text-[#111311]">
              {heading}
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs font-medium text-[#111311] hover:text-forest underline underline-offset-4 shrink-0"
          >
            View all
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
          {products.map((product) => (
            <Link
              key={product._id}
              href={`/products/${product.slug}`}
              className="group block rounded-2xl border border-surface-border/60 bg-white overflow-hidden hover:border-forest/30 transition-colors"
            >
              <div className="aspect-square bg-surface-card p-4 overflow-hidden">
                <img
                  src={product.image}
                  alt={product.name}
                  loading="lazy"
                  className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.04]"
                />
              </div>
              <div className="p-3.5">
                <p className="text-[10px] uppercase tracking-[0.12em] text-[#7c807a] truncate">
                  {product.category}
                </p>
                <p className="mt-0.5 text-[13.5px] font-medium text-[#111311] truncate group-hover:text-forest">
                  {product.name}
                </p>
                <p className="mt-1 text-[13px] font-semibold text-[#111311] tabular-nums">
                  {formatPrice(product.price)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
