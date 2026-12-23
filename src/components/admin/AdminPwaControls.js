'use client';

import { useEffect, useState } from 'react';
import { Download, Share, PlusSquare, X, Smartphone } from 'lucide-react';

export default function AdminInstallButton({ variant = 'sidebar' }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Ensure service worker is registered inside Admin Console too
    if ('serviceWorker' in navigator) {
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
    setIsIos(/iPad|iPhone|iPod/.test(ua) && !('MSStream' in window));

    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowGuide(false);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (isInstalled) return null;

  const handleInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice.catch(() => {});
      setDeferredPrompt(null);
      return;
    }
    setShowGuide(true);
  };

  const label = variant === 'header' ? 'App' : 'Install Admin App';

  return (
    <>
      <button
        type="button"
        onClick={handleInstall}
        className={
          variant === 'header'
            ? 'inline-flex items-center gap-1.5 px-2.5 h-9 rounded-lg border border-[#dce2da] bg-[#eef2ec] hover:bg-[#dfe7dc] text-[11.5px] font-semibold text-[#123123] transition-colors shrink-0'
            : 'w-full flex items-center justify-between px-3.5 py-2 rounded-lg bg-[#e7f991] hover:bg-[#dcf276] text-[#0f261b] text-xs font-semibold transition-colors'
        }
        title="Install Icon Admin as standalone app"
      >
        <span className="inline-flex items-center gap-1.5">
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>{label}</span>
        </span>
        {variant !== 'header' && <Smartphone className="w-3.5 h-3.5 opacity-80" />}
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
            onClick={() => setShowGuide(false)}
          />
          <div className="relative w-full max-w-sm rounded-2xl bg-white text-[#111311] shadow-2xl p-5 space-y-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-forest">
                  Admin App Only
                </p>
                <h3 className="font-serif text-[26px] leading-tight mt-0.5">
                  Install Icon Admin
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-8 h-8 rounded-full bg-[#f4f6f3] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIos ? (
              <div className="text-xs text-[#4a5249] space-y-2.5 leading-relaxed">
                <p>To install this private Admin Console on your iPhone/iPad (required for iOS mobile push notifications):</p>
                <div className="rounded-xl bg-[#f4f6f3] p-3 space-y-2">
                  <p className="flex items-center gap-2">
                    <Share className="w-4 h-4 text-forest shrink-0" />
                    <span>1. Tap <strong>Share</strong> in Safari</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <PlusSquare className="w-4 h-4 text-forest shrink-0" />
                    <span>2. Tap <strong>Add to Home Screen</strong></span>
                  </p>
                  <p>3. Open <strong>Icon Admin</strong> from your Home Screen and tap <strong>Enable Push Alerts</strong>.</p>
                </div>
              </div>
            ) : (
              <div className="text-xs text-[#4a5249] space-y-2.5 leading-relaxed">
                <p>Open your browser menu (<strong>⋮</strong>) and choose <strong>Install app</strong> or <strong>Add to Home screen</strong> to install <strong>Icon Admin</strong> separately from the public store.</p>
                <p className="text-[11px] text-[#6d766c]">
                  Tip: Make sure you are on <strong>/adnangalaxy/dashboard</strong> over HTTPS on live (or localhost).
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 rounded-full bg-forest text-white text-xs font-semibold"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
