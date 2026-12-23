'use client';

import { Check, AlertCircle, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export default function Toast() {
  const { toast, dismissToast } = useCart();

  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[110] w-max max-w-[calc(100vw-2rem)] animate-fade-up">
      <div
        role={isError ? 'alert' : 'status'}
        className={`flex items-center gap-2.5 px-4 py-2.5 rounded-2xl sm:rounded-full shadow-nav text-sm font-medium ${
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
        <span className="leading-snug">{toast.message}</span>
        <button
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className="ml-1 opacity-75 hover:opacity-100 transition-opacity shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
