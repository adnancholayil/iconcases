'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Heart, ShoppingBag, Smartphone, X } from 'lucide-react';
import { getCustomerPhone, setCustomerPhone, getFavorites } from '@/lib/storage';
import { useCart } from '@/context/CartContext';

export default function CustomerPhoneModal() {
  const { itemCount, openCart } = useCart();
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [savedCount, setSavedCount] = useState(0);

  useEffect(() => {
    setSavedCount(getFavorites().length);
    const existing = getCustomerPhone();
    if (existing) return;

    const timer = setTimeout(() => {
      if (!getCustomerPhone()) {
        setOpen(true);
      }
    }, 1800);

    return () => clearTimeout(timer);
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    const digits = String(phone || '').replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(digits)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    setCustomerPhone(digits);
    setError('');
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[92] flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Enter mobile number"
    >
      <div
        className="absolute inset-0 bg-[#0b1a12]/60 backdrop-blur-[2px]"
        onClick={() => setOpen(false)}
      />

      <div className="relative w-full sm:max-w-[400px] bg-white rounded-t-[24px] sm:rounded-[24px] shadow-2xl overflow-hidden animate-modal-in pb-safe sm:pb-0">
        <div className="bg-forest text-white px-6 pt-6 pb-5 relative">
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close"
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-10 h-10 rounded-full bg-limepill text-forest flex items-center justify-center mb-3.5">
            <Smartphone className="w-5 h-5" />
          </div>
          <h2 className="font-serif text-[30px] leading-[1.05]">
            Welcome to icon
          </h2>
          <p className="text-[12.5px] text-white/75 mt-1.5 leading-relaxed">
            Enter your mobile number for faster checkout and easy order tracking. No OTP needed.
          </p>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-4">
          <div>
            <label
              htmlFor="welcome-mobile"
              className="block text-[11px] uppercase tracking-[0.14em] text-[#5e655d] font-semibold mb-1.5"
            >
              Mobile Number
            </label>
            <div className="flex items-center rounded-xl border border-[#d6ddd4] focus-within:border-forest bg-white overflow-hidden transition-colors">
              <span className="px-3.5 py-3 text-sm font-medium text-[#4e554d] bg-[#f4f6f3] border-r border-[#e4e9e2] shrink-0">
                +91
              </span>
              <input
                id="welcome-mobile"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                  if (error) setError('');
                }}
                placeholder="9876543210"
                className="flex-1 min-w-0 px-3.5 py-3 text-[16px] sm:text-sm text-[#111311] bg-transparent focus:outline-none tracking-wide"
              />
            </div>
            {error && <p className="mt-1.5 text-[11.5px] text-[#b94a3e]">{error}</p>}
            <p className="mt-1.5 text-[11px] text-[#7c827b]">
              Saved only in this browser until you clear browser storage.
            </p>
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-full bg-forest hover:bg-forest-light text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <span>Continue</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {(itemCount > 0 || savedCount > 0) && (
            <div className="pt-3 border-t border-[#ecefe9] grid grid-cols-2 gap-2">
              {itemCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    openCart();
                  }}
                  className="py-2 rounded-full bg-sage-wash text-forest text-[12px] font-medium inline-flex items-center justify-center gap-1.5"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Bag ({itemCount})</span>
                </button>
              )}
              {savedCount > 0 && (
                <Link
                  href="/wishlist"
                  onClick={() => setOpen(false)}
                  className="py-2 rounded-full bg-surface-card text-[#111311] text-[12px] font-medium inline-flex items-center justify-center gap-1.5"
                >
                  <Heart className="w-3.5 h-3.5" />
                  <span>Saved ({savedCount})</span>
                </Link>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setOpen(false)}
            className="w-full text-center text-[11.5px] text-[#6d746c] hover:text-[#111311] transition-colors"
          >
            Skip for now
          </button>
        </form>
      </div>
    </div>
  );
}
