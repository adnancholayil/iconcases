'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, Heart, ShoppingBag, Smartphone, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';

const COPY = {
  bag: {
    icon: ShoppingBag,
    title: 'Enter mobile number',
    subtitle: 'Required to add items to your bag. Auto-filled at checkout — no OTP needed.',
    cta: 'Save & Add to Bag',
  },
  buy: {
    icon: Smartphone,
    title: 'Quick checkout',
    subtitle: 'Enter your mobile number to continue buying. No OTP or password needed.',
    cta: 'Save & Continue to Buy',
  },
  favorite: {
    icon: Heart,
    title: 'Save this item',
    subtitle: 'Enter your mobile number to keep favourites saved in your browser. No OTP needed.',
    cta: 'Save & Add to Wishlist',
  },
};

export default function CustomerPhoneModal() {
  const { phonePrompt, submitCustomerPhone, cancelCustomerPhone } = useCart();
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (phonePrompt) {
      setError('');
    }
  }, [phonePrompt]);

  if (!phonePrompt) return null;

  const meta = COPY[phonePrompt.reason] || COPY.bag;
  const Icon = meta.icon;

  const handleSave = async (e) => {
    e.preventDefault();
    const digits = String(phone || '').replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(digits)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    setSaving(true);
    setError('');
    const ok = await submitCustomerPhone(digits);
    setSaving(false);
    if (!ok) {
      setError('Please enter a valid 10-digit Indian mobile number.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[95] flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={meta.title}
    >
      <div
        className="absolute inset-0 bg-[#0b1a12]/60 backdrop-blur-[2px]"
        onClick={cancelCustomerPhone}
      />

      <div className="relative w-full sm:max-w-[390px] bg-white rounded-t-[24px] sm:rounded-[24px] shadow-2xl overflow-hidden animate-modal-in pb-safe sm:pb-0">
        <div className="bg-forest text-white px-6 pt-5 pb-4 relative">
          <button
            type="button"
            onClick={cancelCustomerPhone}
            aria-label="Close"
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="w-10 h-10 rounded-full bg-limepill text-forest flex items-center justify-center mb-3">
            <Icon className="w-4.5 h-4.5" />
          </div>
          <h2 className="font-serif text-[28px] leading-[1.06]">{meta.title}</h2>
          <p className="text-[12.5px] text-white/75 mt-1.5 leading-relaxed">
            {meta.subtitle}
          </p>
        </div>

        <form onSubmit={handleSave} className="p-6 space-y-4">
          <div>
            <label
              htmlFor="action-mobile-input"
              className="block text-[11px] uppercase tracking-[0.14em] text-[#5e655d] font-semibold mb-1.5"
            >
              Mobile Number *
            </label>
            <div className="flex items-center rounded-xl border border-[#d6ddd4] focus-within:border-forest bg-white overflow-hidden transition-colors">
              <span className="px-3.5 py-3 text-sm font-medium text-[#4e554d] bg-[#f4f6f3] border-r border-[#e4e9e2] shrink-0">
                +91
              </span>
              <input
                id="action-mobile-input"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                required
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
              Stored in this browser until cleared. Auto-filled at checkout.
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full h-11 rounded-full bg-forest hover:bg-forest-light text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            <span>{saving ? 'Saving...' : meta.cta}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
