'use client';

import { usePathname } from 'next/navigation';
import { Check, AlertCircle, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export default function Toast() {
  const pathname = usePathname();
  const { toast, dismissToast } = useCart();

  if (!toast) return null;

  const isError = toast.type === 'error';
  const isProductPage = pathname?.startsWith('/products/');

  return (
    <div
      className={`fixed inset-x-0 z-[110] px-4 flex justify-center pointer-events-none ${
        isProductPage ? 'bottom-[86px] lg:bottom-6' : 'bottom-5 sm:bottom-6'
      }`}
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div
        role={isError ? 'alert' : 'status'}
        className={`pointer-events-auto animate-fade-up flex items-center gap-2.5 w-fit max-w-full sm:max-w-md px-3.5 sm:px-4 py-2.5 rounded-2xl sm:rounded-full shadow-nav text-[13px] sm:text-sm font-medium ${
          isError ? 'bg-[#b94a3e] text-white' : 'bg-forest text-white'
        }`}
      >
        {isError ? (
          <AlertCircle className="w-4 h-4 shrink-0" />
        ) : (
          <span className="w-5 h-5 rounded-full bg-limepill text-forest flex items-center justify-center shrink-0">
            <Check className="w-3 h-3 stroke-[2.8]" />
          </span>
        )}
        <span className="leading-snug break-words min-w-0">{toast.message}</span>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className="ml-0.5 p-0.5 opacity-75 hover:opacity-100 transition-opacity shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
