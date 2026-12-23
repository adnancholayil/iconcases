'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Bell, Volume2, VolumeX, Package, ShoppingBag, AlertTriangle, X } from 'lucide-react';
import { adminFetch } from '@/lib/adminApi';
import { formatPrice } from '@/lib/format';

const SEEN_KEY = 'icon_admin_seen_orders';
const SOUND_KEY = 'icon_admin_alert_sound';

function playAlertChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  } catch {
    // browser blocked autoplay audio
  }
}

export default function AdminAlerts() {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState(null);
  const [soundOn, setSoundOn] = useState(true);
  const [unseenCount, setUnseenCount] = useState(0);
  const panelRef = useRef(null);
  const firstRunRef = useRef(true);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SOUND_KEY);
      if (saved === 'false') setSoundOn(false);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const onOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  useEffect(() => {
    let active = true;

    const poll = async () => {
      try {
        const res = await adminFetch('/alerts');
        if (!active || !res.data) return;
        const payload = res.data;
        setData(payload);

        let seen = [];
        try {
          seen = JSON.parse(window.localStorage.getItem(SEEN_KEY) || '[]');
          if (!Array.isArray(seen)) seen = [];
        } catch {
          seen = [];
        }

        const freshOrders = (payload.recentOrders || []).filter(
          (o) => !seen.includes(o._id)
        );
        setUnseenCount(freshOrders.length);

        if (!firstRunRef.current && freshOrders.length > 0) {
          if (soundOn) playAlertChime();
          if (
            typeof window !== 'undefined' &&
            'Notification' in window &&
            Notification.permission === 'granted'
          ) {
            const latest = freshOrders[0];
            new Notification('New Icon Order', {
              body: `${latest.orderNumber} · ${formatPrice(latest.totalPrice)}`,
            });
          }
        }
        firstRunRef.current = false;
      } catch {
        // silent fail on background poll
      }
    };

    poll();
    const timer = setInterval(poll, 30000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [soundOn]);

  const markOrdersSeen = () => {
    if (!data?.recentOrders) return;
    try {
      const ids = data.recentOrders.map((o) => o._id);
      window.localStorage.setItem(SEEN_KEY, JSON.stringify(ids.slice(0, 50)));
      setUnseenCount(0);
    } catch {
      // ignore
    }
  };

  const toggleSound = () => {
    setSoundOn((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SOUND_KEY, String(next));
      } catch {
        // ignore
      }
      if (next) playAlertChime();
      return next;
    });
  };

  const enableBrowserNotifications = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      await Notification.requestPermission().catch(() => {});
    }
  };

  const totalBadge =
    unseenCount + (data?.counts?.lowStock || 0) + (data?.counts?.pendingRequests || 0);

  return (
    <div ref={panelRef} className="relative">
      <button
        type="button"
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next) markOrdersSeen();
        }}
        aria-label="Admin alerts"
        className="relative w-9 h-9 rounded-lg border border-[#dce2da] bg-white hover:bg-[#f4f6f3] flex items-center justify-center text-[#123123] transition-colors"
      >
        <Bell className="w-4 h-4" />
        {totalBadge > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#b94a3e] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
            {totalBadge > 99 ? '99+' : totalBadge}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-[320px] sm:w-[360px] max-h-[75vh] overflow-y-auto rounded-2xl bg-white border border-[#dce2da] shadow-2xl z-50">
          <div className="px-4 py-3 border-b border-[#e8ece6] flex items-center justify-between gap-2 sticky top-0 bg-white">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#123123]">
              Store Alerts
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleSound}
                title={soundOn ? 'Mute alert sound' : 'Enable alert sound'}
                className="p-1.5 rounded-lg hover:bg-[#f4f6f3] text-[#4e554d]"
              >
                {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[#f4f6f3] text-[#4e554d]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="p-3 space-y-3 text-xs">
            {typeof window !== 'undefined' &&
              'Notification' in window &&
              Notification.permission === 'default' && (
                <button
                  type="button"
                  onClick={enableBrowserNotifications}
                  className="w-full py-2 rounded-lg bg-[#eef2ec] hover:bg-[#dfe7dc] text-[#123123] font-medium transition-colors"
                >
                  Enable Desktop / Browser Alerts
                </button>
              )}

            {/* Pending Cancel / Return Requests */}
            {(data?.counts?.pendingRequests || 0) > 0 && (
              <div className="space-y-1.5">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-amber-800 flex items-center gap-1.5 px-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Pending Requests ({data.counts.pendingRequests})</span>
                </p>
                {[...(data.pendingCancels || []), ...(data.pendingReturns || [])].map((req) => (
                  <Link
                    key={req._id}
                    href="/adnangalaxy/orders"
                    onClick={() => setOpen(false)}
                    className="block rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 hover:bg-amber-100/70 transition-colors"
                  >
                    <p className="font-semibold text-[#111311]">
                      {req.orderNumber} · {req.cancelRequest?.status === 'requested' ? 'Cancel' : 'Return'}
                    </p>
                    <p className="text-[11px] text-amber-900 truncate">
                      {req.cancelRequest?.reason || req.returnRequest?.reason}
                    </p>
                  </Link>
                ))}
              </div>
            )}

            {/* Low Stock */}
            <div className="space-y-1.5">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#5e655d] flex items-center gap-1.5 px-1">
                <Package className="w-3.5 h-3.5" />
                <span>Low Stock (≤ {data?.lowStockThreshold ?? 10})</span>
              </p>
              {(data?.lowStockProducts || []).length === 0 ? (
                <p className="text-[11px] text-[#7c847b] px-1">All products well stocked.</p>
              ) : (
                data.lowStockProducts.map((p) => (
                  <Link
                    key={p._id}
                    href={p.productType === 'accessory' ? '/adnangalaxy/accessories' : '/adnangalaxy/products'}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between rounded-xl bg-rose-50/70 border border-rose-200 px-3 py-2 hover:bg-rose-50 transition-colors"
                  >
                    <span className="font-medium text-[#111311] truncate pr-2">{p.name}</span>
                    <span className="font-semibold text-[#b94a3e] tabular-nums shrink-0">
                      {p.countInStock} left
                    </span>
                  </Link>
                ))
              )}
            </div>

            {/* Recent Orders (24h) */}
            <div className="space-y-1.5">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#5e655d] flex items-center gap-1.5 px-1">
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Orders (Last 24h)</span>
              </p>
              {(data?.recentOrders || []).length === 0 ? (
                <p className="text-[11px] text-[#7c847b] px-1">No new orders in the last 24 hours.</p>
              ) : (
                data.recentOrders.slice(0, 5).map((o) => (
                  <Link
                    key={o._id}
                    href="/adnangalaxy/orders"
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between rounded-xl bg-[#f4f6f3] px-3 py-2 hover:bg-[#e7ece5] transition-colors"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="font-semibold text-[#111311] truncate">{o.orderNumber}</p>
                      <p className="text-[10.5px] text-[#687167] truncate">
                        {o.shippingAddress?.fullName} · {o.paymentStatus}
                      </p>
                    </div>
                    <span className="font-semibold text-forest tabular-nums shrink-0">
                      {formatPrice(o.totalPrice)}
                    </span>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
