'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';

const DISMISS_KEY = 'icon_pwa_dismissed_v1';

const PwaContext = createContext({
  canInstall: false,
  isInstalled: false,
  isIos: false,
  triggerInstall: async () => {},
});

export function usePwa() {
  return useContext(PwaContext);
}

export default function PwaManager({ children }) {
  const pathname = usePathname();
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  const isExcludedRoute =
    pathname?.startsWith('/adnangalaxy') ||
    pathname === '/checkout' ||
    pathname === '/cart';

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Register service worker safely in production
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
    }

    const standalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    if (standalone) {
      setIsInstalled(true);
      return;
    }

    const ua = window.navigator.userAgent || '';
    const iosDevice =
      /iPad|iPhone|iPod/.test(ua) && !('MSStream' in window);
    setIsIos(iosDevice);

    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowBanner(false);
      setShowIosGuide(false);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  // Show a gentle, single-line install pill once after 16s on storefront pages
  useEffect(() => {
    if (isInstalled || isExcludedRoute) {
      setShowBanner(false);
      return;
    }
    if (!deferredPrompt && !isIos) return;

    try {
      if (window.localStorage.getItem(DISMISS_KEY) === '1') return;
    } catch {
      // Ignore storage errors
    }

    const timer = window.setTimeout(() => {
      setShowBanner(true);
    }, 16000);
    return () => window.clearTimeout(timer);
  }, [deferredPrompt, isIos, isInstalled, isExcludedRoute]);

  const dismissBanner = useCallback(() => {
    setShowBanner(false);
    try {
      window.localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  }, []);

  const triggerInstall = useCallback(async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice.catch(() => null);
      if (choice?.outcome === 'accepted') {
        setIsInstalled(true);
        setShowBanner(false);
      }
      setDeferredPrompt(null);
      return;
    }
    if (isIos) {
      setShowBanner(false);
      setShowIosGuide(true);
    }
  }, [deferredPrompt, isIos]);

  const canInstall = !isInstalled && (Boolean(deferredPrompt) || isIos);

  return (
    <PwaContext.Provider value={{ canInstall, isInstalled, isIos, triggerInstall }}>
      {children}

      {/* Subtle, Non-Intrusive Install App Pill */}
      {showBanner && canInstall && !isExcludedRoute && (
        <div
          className={`fixed inset-x-0 px-4 z-[65] flex justify-center pointer-events-none ${
            pathname?.startsWith('/products/') ? 'bottom-[86px] lg:bottom-5' : 'bottom-5'
          }`}
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
          <div className="pointer-events-auto animate-fade-up w-full max-w-[380px] rounded-2xl bg-forest text-white border border-white/10 shadow-[0_18px_50px_rgba(0,0,0,0.3)] px-3.5 py-2.5 flex items-center gap-3">
            <img
              src="/icons/icon-192.png"
              alt="Icon App"
              className="w-10 h-10 rounded-xl shrink-0 border border-white/15"
            />
            <div className="flex-1 min-w-0">
              <p className="text-[12.5px] font-semibold leading-tight truncate">
                Get the Icon App
              </p>
              <p className="text-[10.5px] text-white/65 truncate mt-0.5">
                Faster browsing &amp; one-tap tracking
              </p>
            </div>
            <button
              type="button"
              onClick={triggerInstall}
              className="h-8 px-3.5 rounded-full bg-limepill hover:bg-limepill-hover text-[#111311] text-[11.5px] font-semibold inline-flex items-center gap-1 shrink-0 transition-colors"
            >
              <Download className="w-3 h-3" />
              Install
            </button>
            <button
              type="button"
              onClick={dismissBanner}
              aria-label="Dismiss install banner"
              className="p-1 text-white/55 hover:text-white shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Clean iOS Safari Install Guide Modal */}
      {showIosGuide && (
        <div
          className="fixed inset-0 z-[115] flex items-end sm:items-center justify-center p-0 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Install Icon on iPhone"
        >
          <div
            className="absolute inset-0 bg-[#08150e]/65 backdrop-blur-[3px]"
            onClick={() => setShowIosGuide(false)}
          />
          <div className="relative w-full sm:max-w-[380px] bg-white rounded-t-[24px] sm:rounded-[24px] shadow-2xl p-6 pb-safe sm:pb-6 space-y-4 animate-modal-in">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/icons/icon-192.png"
                  alt="Icon App"
                  className="w-11 h-11 rounded-xl border border-[#e3e8e1]"
                />
                <div>
                  <h2 className="font-serif text-[26px] leading-none text-[#111311]">
                    Install Icon App
                  </h2>
                  <p className="text-[11.5px] text-[#6d766c] mt-1">
                    Add to your iPhone Home Screen
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                className="w-8 h-8 rounded-full bg-surface-card flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ol className="space-y-3 text-xs text-[#343c34]">
              <li className="flex items-center gap-3 p-3 rounded-xl bg-surface-soft">
                <span className="w-7 h-7 rounded-full bg-forest text-limepill flex items-center justify-center shrink-0">
                  <Share className="w-3.5 h-3.5" />
                </span>
                <span>
                  Tap the <strong>Share</strong> icon in your Safari toolbar.
                </span>
              </li>
              <li className="flex items-center gap-3 p-3 rounded-xl bg-surface-soft">
                <span className="w-7 h-7 rounded-full bg-forest text-limepill flex items-center justify-center shrink-0">
                  <PlusSquare className="w-3.5 h-3.5" />
                </span>
                <span>
                  Scroll down and tap <strong>Add to Home Screen</strong>.
                </span>
              </li>
              <li className="flex items-center gap-3 p-3 rounded-xl bg-surface-soft">
                <span className="w-7 h-7 rounded-full bg-forest text-limepill flex items-center justify-center shrink-0">
                  <Smartphone className="w-3.5 h-3.5" />
                </span>
                <span>
                  Tap <strong>Add</strong> — Icon launches full-screen like a native app.
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIosGuide(false)}
              className="w-full h-11 rounded-full bg-forest text-white text-sm font-medium"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </PwaContext.Provider>
  );
}
