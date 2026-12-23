'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

function scrollWindowToTop() {
  if (typeof window === 'undefined') return;
  if (window.location.hash) return;
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

export default function ScrollToTop() {
  const pathname = usePathname();
  const prevPathRef = useRef(pathname);

  // Disable browser automatic mid-page scroll restoration on Back/Forward
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    const handlePopState = () => {
      if (window.location.hash) return;
      scrollWindowToTop();
      requestAnimationFrame(scrollWindowToTop);
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  // Scroll immediately to top on every route/page change
  useEffect(() => {
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;
    if (window.location.hash) return;

    scrollWindowToTop();
    const raf = requestAnimationFrame(scrollWindowToTop);
    const timer = window.setTimeout(scrollWindowToTop, 60);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [pathname]);

  return null;
}
