'use client';

import Link from 'next/link';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/format';

export default function CartPage() {
  const { cart, updateQuantity, removeItem, isMutating } = useCart();

  return (
    <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 pt-28 md:pt-32 pb-16">
      <div className="pb-8 border-b border-surface-border">
        <p className="text-[11px] uppercase tracking-[0.18em] text-forest font-medium mb-2">
          YOUR CARRY
        </p>
        <h1 className="font-serif text-[46px] sm:text-[56px] leading-none text-[#111311]">
          Shopping bag
        </h1>
      </div>

      {cart.items.length === 0 ? (
        <div className="py-24 text-center">
          <div className="w-16 h-16 rounded-full bg-surface-card flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-7 h-7 text-[#6b6e6a] stroke-[1.5]" />
          </div>
          <h2 className="font-serif text-[34px] text-[#111311] mb-2">
            Your bag is currently empty
          </h2>
          <p className="text-sm text-[#6b6e6a] mb-7">
            Add mobile cases to begin building your Icon carry.
          </p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-forest hover:bg-forest-light text-white text-sm font-medium transition-colors"
          >
            Explore Cases
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Items table */}
          <div className="lg:col-span-8 space-y-5">
            {cart.items.map((item, idx) => (
              <div
                key={`${item.product}-${item.deviceModel || ''}-${item.purchaseOption || ''}-${idx}`}
                className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 p-4 sm:p-5 rounded-[18px] bg-surface-soft border border-surface-border"
              >
                <Link
                  href={`/products/${item.slug}`}
                  className="w-24 h-24 rounded-xl bg-surface-card flex items-center justify-center shrink-0 p-2"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-contain"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <p className="text-xs text-[#6b6e6a]">{item.category}</p>
                  <Link
                    href={`/products/${item.slug}`}
                    className="font-serif text-[26px] leading-tight text-[#111311] hover:text-forest transition-colors"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-[#6b6e6a] mt-0.5">
                    {item.deviceModel || 'iPhone 16 Pro'}
                    {item.colorName ? ` • ${item.colorName}` : ''}
                    {item.purchaseOption && item.purchaseOption !== 'Case Only'
                      ? ` • ${item.purchaseOption}`
                      : ''}
                  </p>
                  <p className="text-sm text-[#383c38] mt-1">
                    {formatPrice(item.price)} each
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-5">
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
                      className="w-9 h-9 flex items-center justify-center hover:bg-surface-card rounded-l-full"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-medium">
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
                      className="w-9 h-9 flex items-center justify-center hover:bg-surface-card rounded-r-full"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <span className="text-base font-semibold w-20 text-right">
                    {formatPrice(item.price * item.quantity)}
                  </span>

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
                    className="text-[#8d918c] hover:text-badge-sale p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary panel */}
          <aside className="lg:col-span-4">
            <div className="rounded-[20px] bg-surface-card p-7 sticky top-24">
              <h2 className="font-serif text-[30px] leading-none text-[#111311] mb-6">
                Order summary
              </h2>

              <div className="space-y-3 text-sm pb-5 border-b border-surface-border">
                <div className="flex justify-between">
                  <span className="text-[#6b6e6a]">Subtotal ({cart.itemCount} items)</span>
                  <span className="font-medium">{formatPrice(cart.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6b6e6a]">Shipping</span>
                  <span className="font-medium">
                    {cart.shippingPrice === 0 ? 'Complimentary' : formatPrice(cart.shippingPrice)}
                  </span>
                </div>
              </div>

              <div className="flex justify-between py-5">
                <span className="text-base font-medium">Estimated total</span>
                <span className="text-xl font-semibold text-forest">
                  {formatPrice(cart.total)}
                </span>
              </div>

              <Link
                href="/checkout"
                className="w-full py-3.5 rounded-full bg-forest hover:bg-forest-light text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
              >
                Continue to Checkout
                <span className="w-5 h-5 rounded-full bg-limepill text-forest flex items-center justify-center">
                  <ArrowRight className="w-3 h-3 stroke-[2.5]" />
                </span>
              </Link>

              <Link
                href="/shop"
                className="block text-center text-xs text-[#5d615c] hover:text-forest mt-4"
              >
                Continue shopping
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
