'use client';

import Link from 'next/link';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, Truck } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/format';

export default function CartDrawer() {
  const { cart, isOpen, closeCart, updateQuantity, removeItem, isMutating } = useCart();

  if (!isOpen) return null;

  const progress = Math.min(
    100,
    (cart.subtotal / (cart.freeShippingThreshold || 1999)) * 100
  );

  return (
    <div className="fixed inset-0 z-[80] flex justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#0d1f16]/45 backdrop-blur-[2px] transition-opacity"
        onClick={closeCart}
      />

      {/* Drawer panel */}
      <aside className="relative w-full max-w-[420px] bg-white h-[100dvh] shadow-2xl flex flex-col animate-fade-up">
        {/* Header */}
        <div className="px-6 py-5 border-b border-surface-border flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <h2 className="font-serif text-[28px] leading-none text-[#111311]">
              Your bag
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-sage-wash text-forest text-xs font-medium">
              {cart.itemCount}
            </span>
          </div>
          <button
            onClick={closeCart}
            aria-label="Close shopping bag"
            className="w-9 h-9 rounded-full hover:bg-surface-card flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5 text-[#111311]" />
          </button>
        </div>

        {/* Free shipping progress */}
        <div className="px-6 py-3.5 bg-surface-soft border-b border-surface-border">
          <div className="flex items-center gap-2 text-xs text-[#2d322e] mb-2">
            <Truck className="w-3.5 h-3.5 text-forest shrink-0" />
            {cart.remainingForFreeShipping > 0 ? (
              <span>
                Add{' '}
                <strong className="font-semibold text-forest">
                  {formatPrice(cart.remainingForFreeShipping)}
                </strong>{' '}
                more for complimentary shipping
              </span>
            ) : (
              <span className="font-medium text-forest">
                Complimentary shipping unlocked
              </span>
            )}
          </div>
          <div className="w-full h-1.5 rounded-full bg-[#e2e5df] overflow-hidden">
            <div
              className="h-full bg-forest rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Cart items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-surface-card flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7 text-[#6b6e6a] stroke-[1.5]" />
              </div>
              <p className="font-serif text-[26px] text-[#111311] mb-1">
                Your bag is empty
              </p>
              <p className="text-sm text-[#6b6e6a] max-w-[240px] mb-6">
                Explore our minimalist MagSafe and leather cases to elevate your carry.
              </p>
              <Link
                href="/shop"
                onClick={closeCart}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-forest text-white text-sm font-medium hover:bg-forest-light transition-colors"
              >
                Explore Cases
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {cart.items.map((item, idx) => (
                <li
                  key={`${item.product}-${item.deviceModel || ''}-${item.colorName || ''}-${item.purchaseOption || ''}-${idx}`}
                  className="flex gap-4 pb-4 border-b border-surface-border last:border-b-0"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={closeCart}
                    className="w-20 h-20 rounded-xl bg-surface-card flex items-center justify-center shrink-0 p-2 overflow-hidden"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-contain"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] text-[#6b6e6a]">
                          {item.category}
                        </p>
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={closeCart}
                          className="text-sm font-medium text-[#111311] hover:text-forest truncate block"
                        >
                          {item.name}
                        </Link>
                        <p className="text-[11px] text-[#5c665f] mt-0.5 truncate">
                          {item.deviceModel || 'iPhone 16 Pro'}
                          {item.colorName ? ` • ${item.colorName}` : ''}
                          {item.purchaseOption && item.purchaseOption !== 'Case Only'
                            ? ` • ${item.purchaseOption}`
                            : ''}
                        </p>
                      </div>
                      <button
                        onClick={() =>
                          removeItem(item.product, {
                            deviceModel: item.deviceModel,
                            colorName: item.colorName || '',
                            purchaseOption: item.purchaseOption,
                          })
                        }
                        disabled={isMutating}
                        aria-label={`Remove ${item.name}`}
                        className="text-[#8d918c] hover:text-badge-sale transition-colors p-1 -mt-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center rounded-full border border-surface-border bg-white">
                        <button
                          onClick={() =>
                            updateQuantity(item.product, item.quantity - 1, {
                              deviceModel: item.deviceModel,
                              colorName: item.colorName || '',
                              purchaseOption: item.purchaseOption,
                            })
                          }
                          disabled={isMutating}
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center text-[#111311] hover:bg-surface-card rounded-l-full transition-colors disabled:opacity-50"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-medium">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(item.product, item.quantity + 1, {
                              deviceModel: item.deviceModel,
                              colorName: item.colorName || '',
                              purchaseOption: item.purchaseOption,
                            })
                          }
                          disabled={isMutating}
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center text-[#111311] hover:bg-surface-card rounded-r-full transition-colors disabled:opacity-50"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold text-[#111311]">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer totals */}
        {cart.items.length > 0 && (
          <div className="p-5 sm:p-6 pb-safe border-t border-surface-border bg-surface-soft space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#6b6e6a]">Subtotal</span>
              <span className="font-medium text-[#111311]">
                {formatPrice(cart.subtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#6b6e6a]">Shipping</span>
              <span className="font-medium text-[#111311]">
                {cart.shippingPrice === 0 ? 'Free' : formatPrice(cart.shippingPrice)}
              </span>
            </div>
            <div className="pt-2 border-t border-surface-border flex items-center justify-between">
              <span className="text-sm font-medium text-[#111311]">Estimated Total</span>
              <span className="text-base font-semibold text-forest">
                {formatPrice(cart.total)}
              </span>
            </div>

            <div className="pt-2 flex flex-col gap-2">
              <Link
                href="/checkout"
                onClick={closeCart}
                className="w-full py-3.5 px-6 rounded-full bg-forest hover:bg-forest-light text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
              >
                Proceed to Checkout
                <span className="w-5 h-5 rounded-full bg-limepill text-forest flex items-center justify-center">
                  <ArrowRight className="w-3 h-3 stroke-[2.5]" />
                </span>
              </Link>
              <Link
                href="/cart"
                onClick={closeCart}
                className="w-full py-2.5 text-center text-xs font-medium text-[#4a4e49] hover:text-forest transition-colors"
              >
                View full bag
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
