'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, SlidersHorizontal, Smartphone, X } from 'lucide-react';
import { fetchProducts, fetchSupportedDevices } from '@/lib/api';
import ProductCard from '@/components/ui/ProductCard';
import Pagination from '@/components/ui/Pagination';
import CustomSelect from '@/components/ui/CustomSelect';

const CATEGORIES = ['all', 'Leather', 'MagSafe', 'Armor', 'Clear', 'Bio-Flex'];
const COLLECTIONS = [
  { label: 'All Collections', value: 'all' },
  { label: 'Leather', value: 'leather' },
  { label: 'MagSafe', value: 'magsafe' },
  { label: 'Armor', value: 'armor' },
  { label: 'Clear & Bio', value: 'clear-bio' },
];

export default function ShopCatalog() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [collection, setCollection] = useState(searchParams.get('collection') || 'all');
  const [device, setDevice] = useState(searchParams.get('device') || 'all');
  const [deviceList, setDeviceList] = useState([]);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'featured');
  const [bestSeller, setBestSeller] = useState(searchParams.get('bestSeller') === 'true');
  const [newArrival, setNewArrival] = useState(searchParams.get('newArrival') === 'true');
  const [onSale, setOnSale] = useState(searchParams.get('onSale') === 'true');
  const [page, setPage] = useState(1);
  const [isDesktop, setIsDesktop] = useState(true);
  const gridTopRef = useRef(null);

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 1024);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    fetchSupportedDevices('case')
      .then((res) => setDeviceList(res.data || []))
      .catch(() => setDeviceList([]));
  }, []);

  // Reset to page 1 whenever filters or search change
  useEffect(() => {
    setPage(1);
  }, [category, collection, device, search, sort, bestSeller, newArrival, onSale]);

  // Sync when URL query params change from navbar links
  useEffect(() => {
    setCategory(searchParams.get('category') || 'all');
    setCollection(searchParams.get('collection') || 'all');
    setDevice(searchParams.get('device') || 'all');
    setSearch(searchParams.get('search') || '');
    setSort(searchParams.get('sort') || 'featured');
    setBestSeller(searchParams.get('bestSeller') === 'true');
    setNewArrival(searchParams.get('newArrival') === 'true');
    setOnSale(searchParams.get('onSale') === 'true');
  }, [searchParams]);

  const loadCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchProducts({
        productType: 'case',
        category,
        collection,
        device,
        search,
        sort,
        bestSeller: bestSeller ? 'true' : undefined,
        newArrival: newArrival ? 'true' : undefined,
        onSale: onSale ? 'true' : undefined,
      });
      setProducts(res.data || []);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [category, collection, device, search, sort, bestSeller, newArrival, onSale]);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const resetFilters = () => {
    setCategory('all');
    setCollection('all');
    setDevice('all');
    setSearch('');
    setSort('featured');
    setBestSeller(false);
    setNewArrival(false);
    setOnSale(false);
    router.push('/shop');
  };

  const hasActiveFilters =
    category !== 'all' ||
    collection !== 'all' ||
    device !== 'all' ||
    search.trim() !== '' ||
    bestSeller ||
    newArrival ||
    onSale;

  // Strictly 3 rows per page: 4 cols × 3 = 12 desktop, 2 cols × 3 = 6 mobile/tablet
  const pageSize = isDesktop ? 12 : 6;
  const totalPages = Math.max(1, Math.ceil(products.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const visibleProducts = products.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    if (gridTopRef.current) {
      const top = gridTopRef.current.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12 pt-24 sm:pt-28 md:pt-32 pb-16">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-surface-border">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-forest mb-2">
            COMPLETE LINEUP
          </p>
          <h1 className="font-serif text-[46px] sm:text-[58px] leading-[1.02] tracking-[-0.015em] text-[#111311]">
            Shop all mobile cases
          </h1>
          <p className="mt-3 text-sm text-[#6b6e6a] max-w-lg">
            Precision-engineered cases crafted with Italian leather, woven aramid
            fiber, and N52 MagSafe magnetic lock for everyday carry.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-[300px]">
          <Search className="w-4 h-4 text-[#6b6e6a] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search cases..."
            className="w-full pl-11 pr-9 py-2.5 rounded-full bg-surface-card text-sm text-[#111311] placeholder:text-[#7c807a] focus:outline-none focus:ring-2 focus:ring-forest/20"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b6e6a] hover:text-[#111311]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar — single-row scrollable pills on mobile, wraps cleanly on desktop */}
      <div className="py-5 sm:py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0 sm:flex-wrap">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-all ${
                category === cat
                  ? 'bg-forest text-white'
                  : 'bg-surface-card text-[#383c38] hover:bg-sage-wash'
              }`}
            >
              {cat === 'all' ? 'All Categories' : cat}
            </button>
          ))}

          <span className="hidden sm:inline-block w-px h-5 bg-surface-border mx-1 shrink-0" />

          <button
            onClick={() => setBestSeller((v) => !v)}
            className={`px-3.5 py-2 rounded-full text-xs font-medium border whitespace-nowrap shrink-0 transition-colors ${
              bestSeller
                ? 'border-badge-best bg-badge-best/15 text-forest'
                : 'border-surface-border text-[#4d514c] hover:border-forest/40'
            }`}
          >
            Best Sellers
          </button>
          <button
            onClick={() => setNewArrival((v) => !v)}
            className={`px-3.5 py-2 rounded-full text-xs font-medium border whitespace-nowrap shrink-0 transition-colors ${
              newArrival
                ? 'border-forest bg-limepill/40 text-forest'
                : 'border-surface-border text-[#4d514c] hover:border-forest/40'
            }`}
          >
            New Arrivals
          </button>
          <button
            onClick={() => setOnSale((v) => !v)}
            className={`px-3.5 py-2 rounded-full text-xs font-medium border whitespace-nowrap shrink-0 transition-colors ${
              onSale
                ? 'border-badge-sale bg-badge-sale/10 text-badge-sale'
                : 'border-surface-border text-[#4d514c] hover:border-forest/40'
            }`}
          >
            On Sale
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {deviceList.length > 0 && (
            <CustomSelect
              value={device}
              onChange={setDevice}
              icon={Smartphone}
              searchable
              options={[
                { value: 'all', label: 'All Phone Models' },
                ...deviceList.map((m) => ({ value: m, label: m })),
              ]}
              variant="pill"
              align="right"
              ariaLabel="Filter by phone model"
            />
          )}

          <CustomSelect
            value={collection}
            onChange={setCollection}
            options={COLLECTIONS}
            variant="pill"
            align="right"
            ariaLabel="Filter by collection"
          />

          <CustomSelect
            value={sort}
            onChange={setSort}
            icon={SlidersHorizontal}
            variant="pill"
            align="right"
            ariaLabel="Sort products"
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
              onClick={resetFilters}
              className="text-xs font-medium text-badge-sale hover:underline px-2"
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      {/* Results count */}
      <div ref={gridTopRef} className="flex items-center justify-between mb-5 sm:mb-6">
        <p className="text-xs text-[#6b6e6a]">
          {loading
            ? 'Loading cases...'
            : `Showing ${products.length} case${products.length === 1 ? '' : 's'}`}
        </p>
        {!loading && totalPages > 1 && (
          <p className="text-[11px] text-[#7c807a] tabular-nums">
            Page {safePage} of {totalPages}
          </p>
        )}
      </div>

      {/* Grid — 2-column crisp mobile grid on phones, strictly 3 rows per page */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {[...Array(isDesktop ? 8 : 6)].map((_, i) => (
            <div
              key={i}
              className="rounded-[16px] bg-surface-card p-3 sm:p-4 flex flex-col gap-3"
            >
              <div className="aspect-[1/0.92] w-full rounded-[12px] bg-[#e6ebe4] animate-pulse" />
              <div className="space-y-2 pt-1">
                <div className="h-2.5 w-14 rounded-full bg-[#e6ebe4] animate-pulse" />
                <div className="h-3.5 w-3/4 rounded-full bg-[#e6ebe4] animate-pulse" />
                <div className="h-3 w-16 rounded-full bg-[#e6ebe4] animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 rounded-[20px] bg-surface-soft border border-surface-border">
          <p className="font-serif text-[32px] text-[#111311] mb-2">
            No matching cases
          </p>
          <p className="text-sm text-[#6b6e6a] mb-6">
            Try clearing one of your filters or searching with another term.
          </p>
          <button
            onClick={resetFilters}
            className="px-6 py-2.5 rounded-full bg-forest text-white text-sm font-medium hover:bg-forest-light transition-colors"
          >
            Reset Filters
          </button>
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
            onPageChange={handlePageChange}
          />
        </>
      )}
    </div>
  );
}
