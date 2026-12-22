'use client';

import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/format';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const cardRef = useRef(null);
  const [adding, setAdding] = useState(false);
  const [variantIdx, setVariantIdx] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);

  const variants = Array.isArray(product.variants)
    ? product.variants.filter((v) => v && v.image)
    : [];
  const hasMultipleVariants = variants.length > 1;

  // Pause auto-cycle timer when card is scrolled off-screen
  useEffect(() => {
    if (!hasMultipleVariants || !cardRef.current || typeof IntersectionObserver === 'undefined') {
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '80px' }
    );
    observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, [hasMultipleVariants]);

  // Auto-cycle color variant first images every 3 seconds (only when visible & not hovered)
  useEffect(() => {
    if (!hasMultipleVariants || hovered || !inView) return;
    const timer = setInterval(() => {
      setVariantIdx((prev) => (prev + 1) % variants.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [hasMultipleVariants, hovered, inView, variants.length]);

  const activeVariant = variants[variantIdx] || variants[0] || null;
  const displayImage = activeVariant?.image || product.image;
  const displayPrice =
    activeVariant && activeVariant.price !== null && activeVariant.price !== undefined
      ? activeVariant.price
      : product.price;

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (adding) return;
    setAdding(true);
    await addToCart(product._id, 1, true, {
      deviceModel:
        product.compatibility?.[0] ||
        (product.productType === 'accessory' ? 'Standard' : 'iPhone 16 Pro'),
      colorName: activeVariant?.name || '',
    });
    setAdding(false);
  };

  const badgeStyles = {
    Sale: 'bg-badge-sale text-white',
    'Best Sellers': 'bg-badge-best text-white',
    New: 'bg-forest text-limepill',
  };

  return (
    <article
      ref={cardRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group relative flex flex-col bg-surface-card rounded-[13px] sm:rounded-[16px] overflow-hidden transition-shadow duration-300 hover:shadow-soft h-full"
    >
      {/* Top-left status badge */}
      {product.badge && (
        <span
          className={`absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5 z-10 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[9.5px] sm:text-[11px] font-medium leading-none tracking-[0.01em] ${
            badgeStyles[product.badge] || 'bg-forest text-white'
          }`}
        >
          {product.badge}
        </span>
      )}

      {/* Product image area — crossfades smoothly as variants cycle */}
      <Link
        href={`/products/${product.slug}`}
        className="relative flex items-center justify-center px-3 sm:px-6 pt-7 sm:pt-10 pb-2 sm:pb-5 aspect-[1/0.88] sm:aspect-[1/0.92] overflow-hidden"
      >
        <img
          src={displayImage}
          loading="lazy"
          decoding="async"
          alt={activeVariant ? `${product.name} — ${activeVariant.name}` : product.name}
          className="w-full h-full max-w-[145px] max-h-[150px] sm:max-w-[235px] sm:max-h-[245px] object-contain transition-transform duration-500 ease-out group-hover:scale-[1.05] will-change-transform"
        />
      </Link>

      {/* Bottom metadata row */}
      <div className="px-3 pb-3 sm:px-5 sm:pb-5 pt-1 flex items-end justify-between gap-2 mt-auto">
        <div className="min-w-0">
          {/* Subtle color variant swatch dots */}
          {variants.length > 0 && (
            <div className="flex items-center gap-1.5 mb-1.5">
              {variants.slice(0, 6).map((v, i) => (
                <button
                  key={v.name}
                  type="button"
                  title={v.name}
                  aria-label={`Show ${v.name}`}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setVariantIdx(i);
                  }}
                  className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full border transition-all ${
                    i === variantIdx
                      ? 'border-forest ring-1 ring-offset-1 ring-forest scale-110'
                      : 'border-black/20 opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: v.colorHex || '#123123' }}
                />
              ))}
            </div>
          )}

          <p className="text-[10px] sm:text-[11.5px] text-[#6b6e6a] font-normal mb-0.5 truncate">
            {product.category}
          </p>
          <Link
            href={`/products/${product.slug}`}
            className="block text-[12px] sm:text-[14.5px] font-medium text-[#111311] leading-snug truncate hover:text-forest transition-colors"
          >
            {product.name}
          </Link>
          <div className="mt-0.5 sm:mt-1 flex items-center gap-1.5 sm:gap-2 text-[11.5px] sm:text-[13px]">
            <span className="font-medium text-[#111311]">
              {formatPrice(displayPrice)}
            </span>
            {product.compareAtPrice && (
              <span className="text-[#8d918c] line-through font-normal text-[10.5px] sm:text-[12px]">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={adding}
          aria-label={`Add ${product.name} to cart`}
          className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-[#0c0d0c] hover:bg-forest text-white flex items-center justify-center shrink-0 transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-60"
        >
          <ShoppingCart className="w-[12.5px] h-[12.5px] sm:w-[15px] sm:h-[15px] stroke-[1.8]" />
        </button>
      </div>
    </article>
  );
}
