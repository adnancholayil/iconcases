'use client';

import { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const STORAGE_KEY = 'cvr_popup_seen';
const AUTO_ADVANCE_MS = 3000;

function extractSlides(data, isPreview) {
  if (!data) return [];
  const raw = Array.isArray(data.slides) ? data.slides : [];
  if (raw.length > 0) {
    const sorted = [...raw].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    const filtered = isPreview ? sorted : sorted.filter((s) => s && s.isActive !== false);
    if (filtered.length > 0) return filtered;
  }
  return [
    {
      id: 'legacy-1',
      eyebrow: data.eyebrow || 'NEW SEASON',
      title: data.title || 'Atelier Series — Everyday Carry',
      subtitle:
        data.subtitle ||
        'Hand-finished Italian leather and N52 MagSafe protection engineered for flagship devices.',
      image: data.image || '/uploads/brand-showcase.webp',
      ctaLabel: data.ctaLabel || 'Explore Cases',
      ctaHref: data.ctaHref || '/shop',
      isActive: true,
    },
  ];
}

export default function PromoPopupModal({
  initialPopup = null,
  previewData = null,
  initialSlideIndex = 0,
  onClosePreview,
}) {
  const isPreview = Boolean(previewData);
  const [popup, setPopup] = useState(previewData || initialPopup);
  const [open, setOpen] = useState(isPreview);
  const [activeIndex, setActiveIndex] = useState(initialSlideIndex || 0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(null);

  const slides = useMemo(() => extractSlides(popup, isPreview), [popup, isPreview]);
  const totalSlides = slides.length;
  const safeIndex = totalSlides > 0 ? activeIndex % totalSlides : 0;
  const activeSlide = slides[safeIndex] || null;

  useEffect(() => {
    if (isPreview) {
      setPopup(previewData);
      setActiveIndex(initialSlideIndex || 0);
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

      const activeSlides = extractSlides(data, false);
      if (!active || !data || !data.enabled || activeSlides.length === 0) {
        setOpen(false);
        return;
      }

      const versionKey = `${data.updatedStamp || ''}:${activeSlides.map((s) => s.title).join('|')}`;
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
      setActiveIndex(0);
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
  }, [initialPopup, initialSlideIndex, isPreview, previewData]);

  const handleClose = useCallback(() => {
    if (isPreview) {
      onClosePreview?.();
      return;
    }
    if (popup && popup.frequency !== 'always') {
      try {
        const activeSlides = extractSlides(popup, false);
        const versionKey = `${popup.updatedStamp || ''}:${activeSlides.map((s) => s.title).join('|')}`;
        window.sessionStorage.setItem(STORAGE_KEY, versionKey);
      } catch {
        // Ignore storage errors
      }
    }
    setOpen(false);
  }, [isPreview, onClosePreview, popup]);

  const goPrev = useCallback(() => {
    if (totalSlides <= 1) return;
    setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const goNext = useCallback(() => {
    if (totalSlides <= 1) return;
    setActiveIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  // Auto-advance strictly every 3 seconds when open and not hovered/touched
  useEffect(() => {
    if (!open || totalSlides <= 1 || paused) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalSlides);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(id);
  }, [open, totalSlides, paused, safeIndex]);

  // Preload all slide images once modal opens for crisp zero-flicker switching
  useEffect(() => {
    if (!open || totalSlides <= 1) return;
    slides.forEach((s) => {
      if (s?.image) {
        const img = new window.Image();
        img.src = s.image;
      }
    });
  }, [open, slides, totalSlides]);

  // Keyboard navigation (Escape, Left, Right)
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') handleClose();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, handleClose, goPrev, goNext]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
    setPaused(true);
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current !== null && totalSlides > 1) {
      const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
      const diff = endX - touchStartX.current;
      if (diff > 45) goPrev();
      else if (diff < -45) goNext();
    }
    touchStartX.current = null;
    setPaused(false);
  };

  if (!open || !activeSlide) return null;

  const isExternal = /^https?:\/\//i.test(activeSlide.ctaHref || '');
  const href = activeSlide.ctaHref || '/shop';

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={activeSlide.title || 'Featured announcements'}
    >
      <div
        className="absolute inset-0 bg-[#07130d]/72 backdrop-blur-[4px]"
        onClick={handleClose}
      />

      <div
        className="relative w-full max-w-[308px] sm:max-w-[780px] max-h-[82dvh] sm:max-h-[88vh] sm:h-[450px] rounded-[20px] sm:rounded-[24px] overflow-y-auto sm:overflow-hidden bg-forest text-white shadow-[0_28px_80px_rgba(0,0,0,0.45)] ring-1 ring-white/10 grid grid-cols-1 sm:grid-cols-12 animate-modal-in"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Crisp Close button aligned cleanly to top-right */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close popup"
          className="absolute top-2.5 right-2.5 sm:top-4 sm:right-4 z-20 w-8 h-8 rounded-full bg-black/45 sm:bg-white/10 hover:bg-black/70 sm:hover:bg-white/20 text-white flex items-center justify-center transition-colors backdrop-blur-sm"
        >
          <X className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.2]" />
        </button>

        {/* Unobstructed Gallery-Clean Image Panel */}
        <div className="sm:col-span-6 relative bg-[#0c2118] aspect-[16/10] sm:aspect-auto sm:h-full overflow-hidden">
          <img
            key={`${activeSlide.id || safeIndex}-${activeSlide.image}`}
            src={activeSlide.image || '/uploads/brand-showcase.webp'}
            alt={activeSlide.title || 'Featured campaign'}
            className="w-full h-full object-cover object-center animate-popup-img"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/15 pointer-events-none" />

          {/* Single Minimal Slide Counter */}
          {totalSlides > 1 && (
            <span className="absolute top-2.5 left-2.5 sm:top-4 sm:left-4 z-10 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-black/45 backdrop-blur-sm text-[9.5px] sm:text-[10px] font-semibold tracking-[0.14em] text-white/95 tabular-nums">
              {String(safeIndex + 1).padStart(2, '0')} / {String(totalSlides).padStart(2, '0')}
            </span>
          )}
        </div>

        {/* Balanced Architectural Content Panel — compact on mobile, fixed height on desktop */}
        <div className="sm:col-span-6 px-5 pt-4 pb-3.5 sm:px-9 sm:pt-9 sm:pb-6 flex flex-col justify-between min-h-0 sm:h-full">
          {/* Main Copy Block */}
          <div className="flex-1 flex flex-col justify-center sm:pr-5">
            {activeSlide.eyebrow && (
              <p className="text-[9.5px] sm:text-[10.5px] font-semibold uppercase tracking-[0.22em] text-limepill mb-1.5 sm:mb-2.5">
                {activeSlide.eyebrow}
              </p>
            )}

            <h2 className="font-serif text-[25px] sm:text-[39px] leading-[1.06] sm:leading-[1.04] tracking-[-0.015em] text-white text-balance">
              {activeSlide.title}
            </h2>

            {activeSlide.subtitle && (
              <p className="mt-2 sm:mt-3 text-[12px] sm:text-[13.5px] leading-[1.5] sm:leading-[1.58] text-white/75 line-clamp-2 sm:line-clamp-3">
                {activeSlide.subtitle}
              </p>
            )}

            <div className="mt-4 sm:mt-6 flex flex-col items-stretch sm:items-start gap-1.5 sm:gap-2.5">
              {activeSlide.ctaLabel && (
                isExternal ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    onClick={handleClose}
                    className="group w-full inline-flex items-center justify-center gap-2 h-10 sm:h-11 px-5 sm:px-6 rounded-full bg-limepill hover:bg-limepill-hover text-[#111311] text-[12.5px] sm:text-[13px] font-semibold transition-colors"
                  >
                    <span>{activeSlide.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.2] transition-transform group-hover:translate-x-0.5" />
                  </a>
                ) : (
                  <Link
                    href={href}
                    onClick={handleClose}
                    className="group w-full inline-flex items-center justify-center gap-2 h-10 sm:h-11 px-5 sm:px-6 rounded-full bg-limepill hover:bg-limepill-hover text-[#111311] text-[12.5px] sm:text-[13px] font-semibold transition-colors"
                  >
                    <span>{activeSlide.ctaLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.2] transition-transform group-hover:translate-x-0.5" />
                  </Link>
                )
              )}

              <button
                type="button"
                onClick={handleClose}
                className="self-center h-6 sm:h-7 text-[11px] sm:text-[11.5px] text-white/55 hover:text-white transition-colors"
              >
                No thanks, continue browsing
              </button>
            </div>
          </div>

          {/* Aligned Bottom Navigation Row: 3s Progress Pills + Compact Arrows */}
          {totalSlides > 1 && (
            <div className="mt-2.5 pt-2.5 sm:mt-4 sm:pt-3.5 border-t border-white/10 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-1.5">
                {slides.map((s, idx) => {
                  const active = idx === safeIndex;
                  return (
                    <button
                      key={s.id || idx}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`View ad ${idx + 1}: ${s.title}`}
                      className={`relative h-1.5 rounded-full overflow-hidden transition-all duration-300 ${
                        active ? 'w-9 bg-white/25' : 'w-2 bg-white/25 hover:bg-white/50'
                      }`}
                    >
                      {active && (
                        <span
                          key={`${safeIndex}-${paused ? 'p' : 'r'}`}
                          style={paused ? { transform: 'scaleX(1)', animation: 'none' } : undefined}
                          className="absolute inset-0 bg-limepill rounded-full animate-popup-progress"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous ad"
                  className="w-7 h-7 rounded-full border border-white/20 hover:border-limepill hover:text-limepill text-white/80 flex items-center justify-center transition-colors"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next ad"
                  className="w-7 h-7 rounded-full border border-white/20 hover:border-limepill hover:text-limepill text-white/80 flex items-center justify-center transition-colors"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
