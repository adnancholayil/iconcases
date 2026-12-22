'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from '@/components/ui/ProductCard';

export default function SupplementCarousel({ initialProducts = [] }) {
  const [activeTab, setActiveTab] = useState('best'); // 'best' | 'new'
  const [scrollProgress, setScrollProgress] = useState(0);
  const trackRef = useRef(null);

  // Only mobile cases belong in the flagship "Find your case" section
  const casesOnly = initialProducts.filter((p) => p.productType !== 'accessory');

  const filteredProducts =
    activeTab === 'best'
      ? casesOnly.filter((p) => p.isBestSeller)
      : casesOnly.filter((p) => p.isNewArrival);

  const products = filteredProducts.length > 0 ? filteredProducts : casesOnly;

  const updateProgress = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) {
      setScrollProgress(1);
      return;
    }
    setScrollProgress(Math.min(1, Math.max(0, el.scrollLeft / maxScroll)));
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (el) {
      el.scrollTo({ left: 0, behavior: 'smooth' });
      setTimeout(updateProgress, 120);
    }
  }, [activeTab, updateProgress]);

  useEffect(() => {
    updateProgress();
    window.addEventListener('resize', updateProgress);
    return () => window.removeEventListener('resize', updateProgress);
  }, [updateProgress, products.length]);

  const scrollByCard = (direction) => {
    const el = trackRef.current;
    if (!el) return;
    const amount = Math.max(300, el.clientWidth * 0.65);
    el.scrollBy({ left: direction * amount, behavior: 'smooth' });
  };

  const scrollToSectionOnDesktop = () => {
    if (typeof window === 'undefined' || window.innerWidth < 1024) return;
    const section = document.getElementById('find-your-case');
    if (!section) return;
    const targetTop = section.getBoundingClientRect().top + window.scrollY - 76;
    window.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
  };

  const handleTabClick = (tab) => {
    setActiveTab(tab);
    scrollToSectionOnDesktop();
  };

  return (
    <section
      id="find-your-case"
      className="bg-white pt-1 sm:pt-2 md:pt-3 pb-14 md:pb-16 overflow-hidden scroll-mt-[76px]"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Heading + Tab Toggles */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-5 sm:mb-6 md:mb-7">
          <h2
            onClick={scrollToSectionOnDesktop}
            className="font-serif text-[34px] sm:text-[42px] md:text-[46px] leading-[1.04] tracking-[-0.015em] text-[#111311] lg:cursor-pointer"
          >
            Find your case
          </h2>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => handleTabClick('best')}
              className={`px-4 py-2 rounded-full text-[12.5px] font-medium transition-all duration-200 ${
                activeTab === 'best'
                  ? 'bg-surface-card text-[#111311]'
                  : 'text-[#5c605b] hover:text-[#111311]'
              }`}
            >
              Best Sellers
            </button>
            <button
              type="button"
              onClick={() => handleTabClick('new')}
              className={`px-4 py-2 rounded-full text-[12.5px] font-medium transition-all duration-200 ${
                activeTab === 'new'
                  ? 'bg-surface-card text-[#111311]'
                  : 'text-[#5c605b] hover:text-[#111311]'
              }`}
            >
              New Arrivals
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Carousel Track (breaks slightly past right edge like reference image) */}
      <div className="mx-auto max-w-[1440px] pl-5 sm:pl-8 lg:pl-12">
        <div
          ref={trackRef}
          onScroll={updateProgress}
          className="flex gap-3 sm:gap-4 md:gap-5 overflow-x-auto no-scrollbar scroll-smooth pr-5 sm:pr-8 lg:pr-12 pb-2 snap-x snap-mandatory"
        >
          {products.map((product) => (
            <div
              key={product._id || product.slug}
              className="w-[46vw] min-w-[162px] max-w-[200px] sm:w-[42vw] sm:max-w-[300px] md:w-[31vw] lg:w-[23.2%] lg:max-w-[340px] shrink-0 snap-start"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Progress Bar + Circular Arrow Controls */}
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 mt-6 md:mt-7 flex items-center justify-between gap-6">
        <div className="w-[180px] sm:w-[230px] h-[2px] bg-[#e2e3e0] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#111311] rounded-full transition-all duration-300"
            style={{ width: `${Math.max(28, scrollProgress * 100)}%` }}
          />
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            aria-label="Previous cases"
            className="w-9 h-9 rounded-full border border-[#d6d8d4] hover:border-[#111311] hover:bg-surface-soft text-[#111311] flex items-center justify-center transition-colors"
          >
            <ChevronLeft className="w-4 h-4 stroke-[1.8]" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            aria-label="Next cases"
            className="w-9 h-9 rounded-full border border-[#d6d8d4] hover:border-[#111311] hover:bg-surface-soft text-[#111311] flex items-center justify-center transition-colors"
          >
            <ChevronRight className="w-4 h-4 stroke-[1.8]" />
          </button>
        </div>
      </div>
    </section>
  );
}
