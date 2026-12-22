'use client';

import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { fetchProducts } from '@/lib/api';
import ProductCard from '@/components/ui/ProductCard';
import Pagination from '@/components/ui/Pagination';
import CustomSelect from '@/components/ui/CustomSelect';

const ACCESSORY_CATEGORIES = [
  'all',
  'Smart Watches',
  'Smart Rings',
  'Audio',
  'Power Banks',
  'Chargers',
  'Wallets',
  'Cables & Straps',
  'Gadgets',
];

export default function AccessoriesCatalog() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [sort, setSort] = useState(searchParams.get('sort') || 'featured');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [bestSeller, setBestSeller] = useState(searchParams.get('bestSeller') === 'true');
  const [newArrival, setNewArrival] = useState(searchParams.get('newArrival') === 'true');
  const [onSale, setOnSale] = useState(searchParams.get('onSale') === 'true');
  const [currentPage, setCurrentPage] = useState(1);
  const [isDesktop, setIsDesktop] = useState(true);
  const gridTopRef = useRef(null);

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 1024);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetchProducts({
          productType: 'accessory',
          category,
          sort,
          search: search.trim(),
          bestSeller: bestSeller ? 'true' : undefined,
          newArrival: newArrival ? 'true' : undefined,
          onSale: onSale ? 'true' : undefined,
        });
        setProducts(res.data || []);
        setCurrentPage(1);
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [category, sort, search, bestSeller, newArrival, onSale]);

  const pageSize = isDesktop ? 12 : 6;
  const totalPages = Math.max(1, Math.ceil(products.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const visibleProducts = products.slice((safePage - 1) * pageSize, safePage * pageSize);

  const hasActiveFilters =
    category !== 'all' || search.trim() !== '' || bestSeller || newArrival || onSale;

  const resetFilters = () => {
    setCategory('all');
    setSort('featured');
    setSearch('');
    setBestSeller(false);
    setNewArrival(false);
    setOnSale(false);
    router.replace('/accessories');
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10 pt-24 sm:pt-28 md:pt-32 pb-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-7 border-b border-surface-border">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-forest font-semibold mb-2">
            Trending Tech &amp; Carry
          </p>
          <h1 className="font-serif text-[40px] sm:text-[52px] leading-[0.98] tracking-[-0.02em] text-[#111311]">
            Gadgets &amp; accessories
          </h1>
          <p className="mt-2.5 text-[13.5px] sm:text-[14.5px] text-[#60695f] max-w-xl leading-relaxed">
            Smart watches, titanium smart rings, magnetic power banks, ANC audio, and everyday precision gear.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-[300px]">
          <Search className="w-4 h-4 text-[#7f897e] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search watches, rings, chargers..."
            className="w-full h-11 pl-10 pr-9 rounded-full bg-surface-card text-[13px] text-[#111311] placeholder:text-[#868e85] focus:outline-none focus:ring-2 focus:ring-forest/15"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7c847b] hover:text-forest"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category Pills & Sort Row */}
      <div className="py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {ACCESSORY_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-forest text-white'
                    : 'bg-surface-card text-[#3f463e] hover:bg-sage-wash'
                }`}
              >
                {cat === 'all' ? 'All Accessories' : cat}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setBestSeller((v) => !v)}
            className={`px-3.5 py-2 rounded-full text-xs font-medium border whitespace-nowrap transition-colors ${
              bestSeller
                ? 'border-forest bg-forest/10 text-forest'
                : 'border-surface-border text-[#4d514c] hover:border-forest/40'
            }`}
          >
            Best Sellers
          </button>
          <button
            type="button"
            onClick={() => setNewArrival((v) => !v)}
            className={`px-3.5 py-2 rounded-full text-xs font-medium border whitespace-nowrap transition-colors ${
              newArrival
                ? 'border-forest bg-forest/10 text-forest'
                : 'border-surface-border text-[#4d514c] hover:border-forest/40'
            }`}
          >
            New
          </button>
          <button
            type="button"
            onClick={() => setOnSale((v) => !v)}
            className={`px-3.5 py-2 rounded-full text-xs font-medium border whitespace-nowrap transition-colors ${
              onSale
                ? 'border-badge-sale bg-badge-sale/10 text-badge-sale'
                : 'border-surface-border text-[#4d514c] hover:border-forest/40'
            }`}
          >
            On Sale
          </button>

          <CustomSelect
            value={sort}
            onChange={setSort}
            icon={SlidersHorizontal}
            variant="pill"
            align="right"
            ariaLabel="Sort accessories"
            options={[
              { value: 'featured', label: 'Featured' },
              { value: 'newest', label: 'Newest' },
              { value: 'price-asc', label: 'Price: Low to High' },
              { value: 'price-desc', label: 'Price: High to Low' },
              { value: 'rating', label: 'Top Rated' },
            ]}
          />

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-badge-sale hover:underline px-2"
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      {/* Results Count */}
      <div ref={gridTopRef} className="flex items-center justify-between mb-5 sm:mb-6">
        <p className="text-xs text-[#6b6e6a]">
          {loading
            ? 'Loading accessories...'
            : `Showing ${products.length} item${products.length === 1 ? '' : 's'}`}
        </p>
        {!loading && totalPages > 1 && (
          <p className="text-[11px] text-[#7c807a] tabular-nums">
            Page {safePage} of {totalPages}
          </p>
        )}
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="aspect-[1/1.22] rounded-[16px] bg-surface-card animate-pulse"
            />
          ))}
        </div>
      ) : visibleProducts.length === 0 ? (
        <div className="rounded-[20px] bg-surface-soft border border-surface-border p-12 text-center">
          <p className="font-serif text-[30px] text-[#111311] mb-2">
            No accessories found
          </p>
          <p className="text-sm text-[#6b6e6a] mb-6">
            Try clearing filters or add new trending gadgets from the admin console.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="px-6 py-2.5 rounded-full bg-forest text-white text-xs font-medium"
            >
              Show All Accessories
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {visibleProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={products.length}
            pageSize={pageSize}
            onPageChange={(next) => {
              setCurrentPage(next);
              gridTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          />
        </>
      )}
    </div>
  );
}
