'use client';

import { usePathname } from 'next/navigation';
import { MessageCircle } from 'lucide-react';

export default function WhatsAppFloat({ whatsappNumber = '', brandName = 'Icon' }) {
  const pathname = usePathname();
  const raw = whatsappNumber || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '';
  const digits = String(raw).replace(/\D/g, '');

  // Never render with a fake number or inside admin/checkout
  if (!digits || digits.length < 10) return null;
  if (pathname?.startsWith('/adnangalaxy') || pathname === '/checkout') return null;

  const isProductPage = pathname?.startsWith('/products/');
  const message = isProductPage
    ? `Hi ${brandName}, I have a question about this product: ${typeof window !== 'undefined' ? window.location.href : pathname}`
    : `Hi ${brandName}, I need help choosing a mobile case or checking my order.`;

  const href = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      title="Chat on WhatsApp"
      className={`fixed right-4 sm:right-5 z-40 w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-[#123123] hover:bg-[#1b4733] text-[#e7f991] shadow-[0_10px_28px_rgba(18,49,35,0.28)] border border-white/15 flex items-center justify-center transition-transform duration-200 hover:scale-105 active:scale-95 ${
        isProductPage ? 'bottom-[88px] lg:bottom-6' : 'bottom-5 sm:bottom-6'
      }`}
    >
      <MessageCircle className="w-5 h-5 stroke-[1.9]" />
    </a>
  );
}
