'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { fetchProductsBySlugs } from '@/lib/api';
import { getFavorites, setFavorites } from '@/lib/storage';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/format';
import RecentlyViewed from '@/components/product/RecentlyViewed';

export default function WishlistPage() {
  const { addToCart, showToast } = useCart();
  const [slugs, setSlugs] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState('');

  useEffect(() => {
    const saved = getFavorites();
    setSlugs(saved);

    if (saved.length === 0) {
      setProducts([]);
      setLoading(false);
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
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleRemove = (slug) => {
    const next = slugs.filter((s) => s !== slug);
    setSlugs(next);
    setFavorites(next);
    setProducts((prev) => prev.filter((p) => p.slug !== slug));
    showToast('Removed from wishlist');
  };

  const handleMoveToCart = async (product) => {
    setAddingId(product._id);
    const defaultModel = product.compatibility?.[0] || 'iPhone 16 Pro';
    const defaultColor = product.variants?.[0]?.name || '';
    await addToCart(product._id, 1, true, {
      deviceModel: defaultModel,
      colorName: defaultColor,
      purchaseOption: product.productType === 'accessory' ? 'Standard' : 'Case Only',
    });
    setAddingId('');
  };

  return (
    <div className="bg-white pt-28 sm:pt-32 pb-20 min-h-[70vh]">
      <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12">
        <div className="pb-8 border-b border-surface-border flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-forest mb-2">
              SAVED ITEMS
            </p>
            <h1 className="font-serif text-[44px] sm:text-[54px] leading-[1.02] tracking-[-0.015em] text-[#111311]">
              Your wishlist
            </h1>
          </div>
          {products.length > 0 && (
            <p className="text-xs text-[#6b6e6a] tabular-nums">
              {products.length} saved item{products.length > 1 ? 's' : ''}
            </p>
          )}
        </div>

        {loading ? (
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="space-y-3 animate-pulse">
                <div className="aspect-[4/5] rounded-2xl bg-[#f1f3ef]" />
                <div className="h-4 w-3/4 rounded bg-[#f1f3ef]" />
                <div className="h-3.5 w-1/3 rounded bg-[#f1f3ef]" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="py-20 text-center max-w-md mx-auto">
            <div className="w-14 h-14 rounded-full bg-surface-card text-[#6b6e6a] flex items-center justify-center mx-auto mb-5">
              <Heart className="w-6 h-6 stroke-[1.5]" />
            </div>
            <h2 className="font-serif text-[32px] text-[#111311] leading-tight">
              No saved items yet
            </h2>
            <p className="mt-2.5 text-sm text-[#6b6e6a] leading-relaxed">
              Tap the heart icon on any case or accessory to save your favourites here for later.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-forest text-white text-sm font-medium hover:bg-forest-light transition-colors"
              >
                <span>Explore Cases</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/accessories"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-surface-border text-[#111311] text-sm font-medium hover:border-[#111311] transition-colors"
              >
                Accessories
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {products.map((product) => (
              <div
                key={product._id}
                className="group flex flex-col rounded-2xl border border-surface-border/70 overflow-hidden bg-white"
              >
                <div className="relative aspect-[4/5] bg-surface-card overflow-hidden">
                  <Link href={`/products/${product.slug}`} className="block w-full h-full">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-contain p-5 transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleRemove(product.slug)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 border border-black/10 text-[#6b6e6a] hover:text-[#b94a3e] flex items-center justify-center shadow-sm transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="p-4 flex flex-col flex-1">
                  <p className="text-[10.5px] uppercase tracking-[0.12em] text-[#7c807a]">
                    {product.category}
                  </p>
                  <Link
                    href={`/products/${product.slug}`}
                    className="mt-1 text-[14.5px] font-medium text-[#111311] hover:text-forest line-clamp-2 leading-snug"
                  >
                    {product.name}
                  </Link>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-sm font-semibold text-[#111311] tabular-nums">
                      {formatPrice(product.price)}
                    </span>
                    {product.compareAtPrice > product.price && (
                      <span className="text-xs text-[#8a8e88] line-through tabular-nums">
                        {formatPrice(product.compareAtPrice)}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleMoveToCart(product)}
                    disabled={product.countInStock < 1 || addingId === product._id}
                    className="mt-4 w-full py-2.5 rounded-full bg-forest hover:bg-forest-light text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>
                      {product.countInStock < 1
                        ? 'Out of Stock'
                        : addingId === product._id
                          ? 'Adding...'
                          : 'Add to Bag'}
                    </span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <RecentlyViewed heading="Recently viewed" />
    </div>
  );
}
