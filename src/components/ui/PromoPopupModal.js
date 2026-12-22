'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { ArrowRight, X } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const STORAGE_KEY = 'cvr_popup_seen';

export default function PromoPopupModal({ initialPopup = null, previewData = null, onClosePreview }) {
  const isPreview = Boolean(previewData);
  const [popup, setPopup] = useState(previewData || initialPopup);
  const [open, setOpen] = useState(isPreview);

  useEffect(() => {
    if (isPreview) {
      setPopup(previewData);
      setOpen(true);
      return;
    }

    let active = true;
    let timerId = null;

    const loadAndSchedule = async () => {
      let data = initialPopup;
      try {
        const res = await fetch(`${API_URL}/storefront/config`, { cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          if (json?.data?.promoPopup) {
            data = json.data.promoPopup;
          }
        }
      } catch {
        // Keep initial SSR config if fetch fails
      }

      if (!active || !data || !data.enabled) {
        setOpen(false);
        return;
      }

      const versionKey = `${data.updatedStamp || ''}:${data.title || ''}`;
      if (data.frequency !== 'always') {
        try {
          if (window.sessionStorage.getItem(STORAGE_KEY) === versionKey) {
            return;
          }
        } catch {
          // Ignore storage errors
        }
      }

      setPopup(data);
      const delayMs = Math.max(0, Math.min(30, Number(data.delaySeconds ?? 2))) * 1000;
      timerId = window.setTimeout(() => {
        if (active) setOpen(true);
      }, delayMs);
    };

    loadAndSchedule();

    return () => {
      active = false;
      if (timerId) window.clearTimeout(timerId);
    };
  }, [initialPopup, isPreview, previewData]);

  const handleClose = useCallback(() => {
    if (isPreview) {
      onClosePreview?.();
      return;
    }
    if (popup && popup.frequency !== 'always') {
      try {
        const versionKey = `${popup.updatedStamp || ''}:${popup.title || ''}`;
        window.sessionStorage.setItem(STORAGE_KEY, versionKey);
      } catch {
        // Ignore storage errors
      }
    }
    setOpen(false);
  }, [isPreview, onClosePreview, popup]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, handleClose]);

  if (!open || !popup) return null;

  const isExternal = /^https?:\/\//i.test(popup.ctaHref || '');
  const href = popup.ctaHref || '/shop';

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={popup.title || 'Featured announcement'}
    >
      <div
        className="absolute inset-0 bg-[#08150e]/70 backdrop-blur-[3px] animate-fade-in"
        onClick={handleClose}
      />

      <div className="relative w-full max-w-[360px] sm:max-w-[760px] rounded-[24px] overflow-hidden bg-forest text-white shadow-2xl grid grid-cols-1 sm:grid-cols-12 animate-modal-in">
        {/* Close button */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close popup"
          className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center transition-colors backdrop-blur-sm"
        >
          <X className="w-4 h-4 stroke-[2.2]" />
        </button>

        {/* Image Panel */}
        <div className="sm:col-span-6 relative bg-[#0c2118] aspect-[16/10] sm:aspect-auto sm:min-h-[420px] overflow-hidden">
          <img
            src={popup.image || '/images/real/atelier-sage-3.webp'}
            alt={popup.title || 'Featured campaign'}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest/40 via-transparent to-transparent sm:hidden" />
        </div>

        {/* Editorial Content Panel */}
        <div className="sm:col-span-6 p-6 sm:p-10 flex flex-col justify-center">
          {popup.eyebrow && (
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-limepill mb-3">
              {popup.eyebrow}
            </p>
          )}

          <h2 className="font-serif text-[32px] sm:text-[42px] leading-[1.03] tracking-[-0.015em] text-white">
            {popup.title}
          </h2>

          {popup.subtitle && (
            <p className="mt-3.5 text-[13px] sm:text-[14px] leading-relaxed text-white/78">
              {popup.subtitle}
            </p>
          )}

          <div className="mt-6 sm:mt-8 flex flex-col gap-2.5">
            {popup.ctaLabel && (
              isExternal ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  onClick={handleClose}
                  className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-limepill hover:bg-limepill-hover text-[#111311] text-[13px] font-semibold transition-colors"
                >
                  {popup.ctaLabel}
                  <ArrowRight className="w-4 h-4 stroke-[2.2]" />
                </a>
              ) : (
                <Link
                  href={href}
                  onClick={handleClose}
                  className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full bg-limepill hover:bg-limepill-hover text-[#111311] text-[13px] font-semibold transition-colors"
                >
                  {popup.ctaLabel}
                  <ArrowRight className="w-4 h-4 stroke-[2.2]" />
                </Link>
              )
            )}

            <button
              type="button"
              onClick={handleClose}
              className="h-9 text-[12px] text-white/60 hover:text-white transition-colors"
            >
              No thanks, continue browsing
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
