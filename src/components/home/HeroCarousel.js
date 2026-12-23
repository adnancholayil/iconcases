'use client';

import Link from 'next/link';
import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const DEFAULT_SLIDES = [
  {
    id: 'slide-1',
    mode: 'split',
    eyebrow: 'SIGNATURE SERIES',
    headlineTop: 'Precision crafted',
    headlineBottomPrefix: 'for ',
    headlineBottomItalic: 'everyday carry.',
    ctaLabel: 'Shop Now',
    ctaHref: '/shop',
    leftImage: '/uploads/hero-sage-leather.webp',
    rightImage: '/uploads/hero-tech-flatlay.webp',
    image: '/uploads/brand-showcase.webp',
  },
];

export default function HeroCarousel({ slides }) {
  const HERO_SLIDES = Array.isArray(slides) && slides.length > 0 ? slides : DEFAULT_SLIDES;
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState(null);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  }, [HERO_SLIDES.length]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, [HERO_SLIDES.length]);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(goNext, 6500);
    return () => clearInterval(timer);
  }, [paused, goNext]);

  const slide = HERO_SLIDES[activeIndex];
  const progressPercent = ((activeIndex + 1) / HERO_SLIDES.length) * 100;

  const handleTouchStart = (e) => {
    setTouchStartX(e.touches[0].clientX);
    setPaused(true);
  };

  const handleTouchEnd = (e) => {
    if (touchStartX === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 45) {
      if (delta < 0) goNext();
      else goPrev();
    }
    setTouchStartX(null);
    setPaused(false);
  };

  return (
    <section
      className="relative w-full h-[500px] sm:h-[560px] md:h-[600px] lg:h-[650px] xl:h-[680px] overflow-hidden bg-sage"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Background slides */}
      {HERO_SLIDES.map((s, idx) => {
        const isActive = idx === activeIndex;
        return (
          <div
            key={s.id}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${
              isActive ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none'
            }`}
          >
            {s.mode === 'split' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 w-full h-full">
                <div className="relative w-full h-full bg-[#7d886b] overflow-hidden">
                  <img
                    src={s.leftImage}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                    fetchPriority={idx === 0 ? 'high' : 'auto'}
                    alt=""
                    className={`w-full h-full object-cover object-center transition-transform duration-[7000ms] ease-out will-change-transform ${
                      isActive ? 'scale-[1.03]' : 'scale-100'
                    }`}
                  />
                </div>
                <div className="relative hidden md:block w-full h-full bg-forest overflow-hidden">
                  <img
                    src={s.rightImage}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                    fetchPriority={idx === 0 ? 'high' : 'auto'}
                    alt=""
                    className={`w-full h-full object-cover object-center transition-transform duration-[7000ms] ease-out will-change-transform ${
                      isActive ? 'scale-[1.04]' : 'scale-100'
                    }`}
                  />
                </div>
              </div>
            ) : (
              <div className="relative w-full h-full bg-forest overflow-hidden">
                <img
                  src={s.image}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  fetchPriority={idx === 0 ? 'high' : 'auto'}
                  alt=""
                  className={`w-full h-full object-cover object-center transition-transform duration-[7000ms] ease-out will-change-transform ${
                    isActive ? 'scale-[1.03]' : 'scale-100'
                  }`}
                />
              </div>
            )}

            {/* Refined readability scrim */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-black/35" />
          </div>
        );
      })}

      {/* Centered Editorial Content */}
      <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-5 pt-24 sm:pt-24 pb-14 sm:pb-16">
        <div key={slide.id} className="max-w-3xl mx-auto animate-fade-up">
          <p className="text-[10.5px] sm:text-[11px] font-medium uppercase tracking-[0.2em] text-white/95 mb-2.5 sm:mb-3.5 drop-shadow-sm">
            {slide.eyebrow}
          </p>

          <h1 className="font-serif text-white text-[42px] sm:text-[58px] md:text-[68px] lg:text-[78px] leading-[0.98] tracking-[-0.015em] drop-shadow-[0_2px_18px_rgba(0,0,0,0.22)]">
            <span className="block">{slide.headlineTop}</span>
            <span className="block">
              {slide.headlineBottomPrefix}
              <em className="italic font-normal">{slide.headlineBottomItalic}</em>
            </span>
          </h1>

          <div className="mt-5 sm:mt-7 flex justify-center">
            <Link
              href={slide.ctaHref}
              className="group inline-flex items-center gap-2.5 pl-5 pr-1.5 py-1.5 sm:pl-6 sm:pr-2 sm:py-2 rounded-full bg-limepill hover:bg-limepill-hover text-[#111311] text-[12px] sm:text-[13px] font-semibold tracking-[0.01em] transition-all duration-200 shadow-md hover:shadow-lg"
            >
              <span>{slide.ctaLabel}</span>
              <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#0b0d0b] text-white flex items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5">
                <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.2]" />
              </span>
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Carousel Indicator Controls (1/3 — < >) */}
      <div className="absolute bottom-7 sm:bottom-9 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 sm:gap-4 text-white">
        <span className="text-[11px] sm:text-[11.5px] font-medium tracking-[0.08em] tabular-nums">
          {activeIndex + 1}/{HERO_SLIDES.length}
        </span>

        <div className="w-16 sm:w-24 h-[2px] bg-white/30 rounded-full overflow-hidden">
          <div
            className="h-full bg-white rounded-full transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous slide"
            className="p-1 text-white/85 hover:text-limepill transition-colors"
          >
            <ChevronLeft className="w-4 h-4 stroke-[2]" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next slide"
            className="p-1 text-white/85 hover:text-limepill transition-colors"
          >
            <ChevronRight className="w-4 h-4 stroke-[2]" />
          </button>
        </div>
      </div>

      {/* Curved White Content Sheet Lip (click on desktop smoothly scrolls to Find your case) */}
      <button
        type="button"
        aria-label="Scroll to cases"
        onClick={() => {
          if (typeof window === 'undefined' || window.innerWidth < 1024) return;
          const section = document.getElementById('find-your-case');
          if (!section) return;
          const targetTop = section.getBoundingClientRect().top + window.scrollY - 76;
          window.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
        }}
        className="absolute bottom-0 left-0 right-0 h-5 sm:h-7 bg-white rounded-t-[20px] sm:rounded-t-[28px] z-10 pointer-events-none lg:pointer-events-auto lg:cursor-pointer"
      />
    </section>
  );
}
