'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Check, Download, Instagram } from 'lucide-react';
import { subscribeNewsletter } from '@/lib/api';
import { usePwa } from '@/components/ui/PwaManager';

export default function Footer({ config }) {
  const { canInstall, triggerInstall } = usePwa();
  const brandName = config?.brandName || 'icon';
  const contactEmail = config?.business?.contactEmail || '';
  const instagramUrl = config?.business?.instagramUrl || '';
  const businessAddress = config?.business?.businessAddress || '';
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ state: 'idle', message: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus({ state: 'loading', message: '' });
    try {
      const res = await subscribeNewsletter(email.trim());
      setStatus({ state: 'success', message: res.message || 'Subscribed to the journal.' });
      setEmail('');
    } catch (err) {
      setStatus({ state: 'error', message: err.message });
    }
  };

  return (
    <footer className="mt-auto bg-forest text-white overflow-hidden">
      <div className="mx-auto max-w-[1380px] px-6 sm:px-10 md:px-12">
        {/* Top Quiet Editorial Dispatch Row */}
        <div className="py-12 sm:py-16 border-b border-white/15 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-lg">
            <p className="text-[10.5px] uppercase tracking-[0.22em] text-white/45 mb-3">
              The Carry Studio
            </p>
            <h2 className="font-serif text-[36px] sm:text-[46px] leading-[1.02] tracking-[-0.02em] text-white font-normal">
              Crafted for quiet{' '}
              <span className="italic text-limepill/90">permanence.</span>
            </h2>
          </div>

          <div className="w-full max-w-[360px]">
            <p className="text-[10.5px] uppercase tracking-[0.2em] text-white/45 mb-2.5">
              Private Dispatch
            </p>
            <form
              onSubmit={handleSubmit}
              className="flex items-center border-b border-white/30 focus-within:border-limepill pb-2.5 transition-colors"
            >
              <input
                id="footer-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="flex-1 min-w-0 bg-transparent text-[13.5px] text-white placeholder:text-white/40 focus:outline-none pr-3"
              />
              <button
                type="submit"
                disabled={status.state === 'loading'}
                aria-label="Subscribe to Private Dispatch"
                className="text-white/80 hover:text-limepill transition-colors disabled:opacity-50 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em]"
              >
                {status.state === 'success' ? (
                  <>
                    <span>Joined</span>
                    <Check className="w-3.5 h-3.5 stroke-[2.2] text-limepill" />
                  </>
                ) : (
                  <>
                    <span>Join</span>
                    <ArrowRight className="w-3.5 h-3.5 stroke-[1.7]" />
                  </>
                )}
              </button>
            </form>
            {status.message && (
              <p
                className={`mt-2 text-[11px] ${
                  status.state === 'error' ? 'text-rose-200' : 'text-limepill/90'
                }`}
              >
                {status.message}
              </p>
            )}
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
              Precision-engineered mobile protection shaped in leather, aramid fiber, and frosted glass for flagship devices.
            </p>
            {instagramUrl && (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 text-[12px] text-white/75 hover:text-limepill transition-colors"
              >
                <Instagram className="w-4 h-4" />
                <span>Follow on Instagram</span>
              </a>
            )}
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
                  Wishlist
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
                  Returns &amp; Refunds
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

          {/* Studio */}
          <div className="col-span-2 lg:col-span-2">
            <h3 className="text-[10.5px] uppercase tracking-[0.2em] text-white/40 mb-4">
              Studio
            </h3>
            <div className="space-y-2.5 text-[13px] text-white/70 leading-relaxed">
              <p>Monday – Saturday</p>
              <p className="text-white/55">10:00 – 19:00 IST</p>
              {contactEmail ? (
                <a
                  href={`mailto:${contactEmail}`}
                  className="pt-2 block text-white/85 hover:text-limepill transition-colors break-all"
                >
                  {contactEmail}
                </a>
              ) : (
                <Link
                  href="/contact"
                  className="pt-2 block text-white/85 hover:text-limepill transition-colors"
                >
                  Contact Support
                </Link>
              )}
              <p className="text-[12px] text-white/45">
                {businessAddress || 'India'}
              </p>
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
