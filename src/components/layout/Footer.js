'use client';

import Link from 'next/link';
import { ArrowRight, Download, Instagram, Mail, MessageCircle, Phone } from 'lucide-react';
import { usePwa } from '@/components/ui/PwaManager';

export default function Footer({ config }) {
  const { canInstall, triggerInstall } = usePwa();
  const brandName = config?.brandName || 'icon';
  const contactEmail = config?.business?.contactEmail || 'iconcasesindia@gmail.com';
  const instagramUrl =
    config?.business?.instagramUrl || 'https://www.instagram.com/iconcases.in/';
  const whatsappRaw = config?.business?.whatsappNumber || '+917448739202';
  const whatsappDigits = String(whatsappRaw).replace(/\D/g, '') || '917448739202';
  const whatsappDisplay = '+91 7448739202';
  const whatsappHref = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
    'Hi Icon Cases, I have a question about your products.'
  )}`;

  return (
    <footer className="mt-auto bg-forest text-white overflow-hidden">
      <div className="mx-auto max-w-[1380px] px-6 sm:px-10 md:px-12">
        {/* Top Direct Instagram CTA Row */}
        <div className="py-12 sm:py-16 border-b border-white/15 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-xl">
            <p className="text-[10.5px] uppercase tracking-[0.22em] text-limepill/85 mb-3 flex items-center gap-2">
              <Instagram className="w-3.5 h-3.5" />
              <span>@iconcases.in</span>
            </p>
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group block"
            >
              <h2 className="font-serif text-[36px] sm:text-[46px] leading-[1.04] tracking-[-0.02em] text-white font-normal">
                Follow our{' '}
                <span className="italic text-limepill group-hover:underline underline-offset-8 decoration-1">
                  Instagram
                </span>{' '}
                account.
              </h2>
            </a>
            <p className="mt-3 text-[13.5px] text-white/65 max-w-md leading-relaxed">
              New case drops, real device videos, restock alerts, and everyday carry inspiration.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-limepill hover:bg-limepill-hover text-[#111311] text-[13px] font-semibold transition-colors"
            >
              <Instagram className="w-4 h-4" />
              <span>Follow @iconcases.in</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-white/25 hover:border-limepill hover:text-limepill text-white text-[13px] font-medium transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Middle Balanced Architectural Navigation Grid */}
        <div className="py-12 sm:py-14 grid grid-cols-2 lg:grid-cols-12 gap-y-10 gap-x-8 border-b border-white/15">
          {/* Brand Summary */}
          <div className="col-span-2 lg:col-span-4 lg:pr-10">
            <Link
              href="/"
              className="font-serif text-[32px] leading-none tracking-[-0.02em] text-white inline-block"
            >
              {brandName}
            </Link>
            <p className="mt-4 text-[13px] text-white/60 leading-[1.7] max-w-[290px]">
              Precision-engineered mobile cases, leather sleeves, and everyday tech accessories crafted for flagship devices.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="inline-flex items-center gap-1.5 text-[12px] text-white/75 hover:text-limepill transition-colors"
              >
                <Instagram className="w-3.5 h-3.5" />
                <span>Instagram</span>
              </a>
              <span className="text-white/25">·</span>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="inline-flex items-center gap-1.5 text-[12px] text-white/75 hover:text-limepill transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
              <span className="text-white/25">·</span>
              <a
                href={`mailto:${contactEmail}`}
                aria-label="Email"
                className="inline-flex items-center gap-1.5 text-[12px] text-white/75 hover:text-limepill transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Email</span>
              </a>
            </div>
          </div>

          {/* Collection */}
          <div className="lg:col-span-2">
            <h3 className="text-[10.5px] uppercase tracking-[0.2em] text-white/40 mb-4">
              Collection
            </h3>
            <ul className="space-y-3 text-[13px] text-white/80">
              <li>
                <Link href="/shop" className="hover:text-limepill transition-colors">
                  All Cases
                </Link>
              </li>
              <li>
                <Link href="/accessories" className="hover:text-limepill transition-colors">
                  Accessories &amp; Tech
                </Link>
              </li>
              <li>
                <Link href="/collections/leather" className="hover:text-limepill transition-colors">
                  Atelier Leather
                </Link>
              </li>
              <li>
                <Link href="/collections/magsafe" className="hover:text-limepill transition-colors">
                  MagSafe Series
                </Link>
              </li>
              <li>
                <Link href="/collections/armor" className="hover:text-limepill transition-colors">
                  Aramid Armor
                </Link>
              </li>
              <li>
                <Link href="/collections/clear-bio" className="hover:text-limepill transition-colors">
                  Clear &amp; Bio
                </Link>
              </li>
            </ul>
          </div>

          {/* Client Services */}
          <div className="lg:col-span-2">
            <h3 className="text-[10.5px] uppercase tracking-[0.2em] text-white/40 mb-4">
              Client Services
            </h3>
            <ul className="space-y-3 text-[13px] text-white/80">
              <li>
                <Link href="/track" className="hover:text-limepill transition-colors">
                  Track Order
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-limepill transition-colors">
                  Saved Items
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-limepill transition-colors">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-limepill transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-limepill transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-limepill transition-colors">
                  Materials &amp; Craft
                </Link>
              </li>
              {canInstall && (
                <li>
                  <button
                    type="button"
                    onClick={triggerInstall}
                    className="inline-flex items-center gap-1.5 text-limepill/90 hover:text-limepill transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Install Web App</span>
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Policies */}
          <div className="lg:col-span-2">
            <h3 className="text-[10.5px] uppercase tracking-[0.2em] text-white/40 mb-4">
              Policies
            </h3>
            <ul className="space-y-3 text-[13px] text-white/80">
              <li>
                <Link href="/shipping" className="hover:text-limepill transition-colors">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link href="/returns" className="hover:text-limepill transition-colors">
                  3-Day Returns &amp; Refunds
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-limepill transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-limepill transition-colors">
                  Terms &amp; Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Store & Customer Care */}
          <div className="col-span-2 lg:col-span-2">
            <h3 className="text-[10.5px] uppercase tracking-[0.2em] text-white/40 mb-4">
              Support
            </h3>
            <div className="space-y-2.5 text-[13px] text-white/75 leading-relaxed">
              <p className="font-medium text-white">Open 24 × 7 Online</p>
              <p className="text-white/60 text-[12px]">Customer Care: 9 AM – 10 PM IST</p>
              <a
                href={`tel:+${whatsappDigits}`}
                className="pt-1.5 inline-flex items-center gap-1.5 text-white/90 hover:text-limepill transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{whatsappDisplay}</span>
              </a>
              <a
                href={`mailto:${contactEmail}`}
                className="block text-white/85 hover:text-limepill transition-colors break-all text-[12.5px]"
              >
                {contactEmail}
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Quiet Legal & Payment Strip */}
        <div className="py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11.5px] text-white/45 tracking-wide">
          <p>© {new Date().getFullYear()} {brandName} – Cases &amp; Accessories. All rights reserved.</p>
          <p className="text-white/45">UPI · PhonePe · Net Banking · Cash on Delivery</p>
        </div>
      </div>

      {/* Subtle Editorial Watermark */}
      <div
        aria-hidden="true"
        className="select-none pointer-events-none flex justify-center overflow-hidden leading-none -mb-[0.18em]"
      >
        <span className="font-serif text-[26vw] sm:text-[21vw] tracking-[-0.04em] text-white/[0.035] lowercase whitespace-nowrap">
          {brandName}
        </span>
      </div>
    </footer>
  );
}
