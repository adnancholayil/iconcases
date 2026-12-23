'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  BellRing,
  Volume2,
  VolumeX,
  Package,
  ShoppingBag,
  AlertTriangle,
  X,
  Send,
  CheckCircle2,
} from 'lucide-react';
import { adminFetch } from '@/lib/adminApi';
import { formatPrice } from '@/lib/format';

const SEEN_KEY = 'icon_admin_seen_orders';
const SOUND_KEY = 'icon_admin_alert_sound';

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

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
  const [pushSupported, setPushSupported] = useState(false);
  const [pushActive, setPushActive] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const [pushMessage, setPushMessage] = useState('');
  const [currentEndpoint, setCurrentEndpoint] = useState('');
  const panelRef = useRef(null);
  const firstRunRef = useRef(true);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SOUND_KEY);
      if (saved === 'false') setSoundOn(false);
    } catch {
      // ignore
    }

    const supported =
      typeof window !== 'undefined' &&
      'serviceWorker' in navigator &&
      'PushManager' in window &&
      'Notification' in window;
    setPushSupported(supported);

    if (supported) {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then((reg) => reg.pushManager.getSubscription())
        .then((sub) => {
          if (sub) {
            setPushActive(true);
            setCurrentEndpoint(sub.endpoint);
          }
        })
        .catch(() => {});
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
            Notification.permission === 'granted' &&
            !pushActive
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
  }, [soundOn, pushActive]);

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

  const handleEnablePush = async () => {
    setPushMessage('');
    if (!pushSupported) {
      setPushMessage('Push alerts need HTTPS on Chrome/Android or iOS Home Screen app.');
      return;
    }
    setPushBusy(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setPushMessage('Notification permission denied in browser settings.');
        return;
      }

      const keyRes = await adminFetch('/push/public-key');
      const publicKey = keyRes.data?.publicKey;
      if (!publicKey) {
        setPushMessage('Push keys unavailable from server.');
        return;
      }

      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(publicKey),
        });
      }

      const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      await adminFetch('/push/subscribe', {
        method: 'POST',
        body: {
          subscription: sub.toJSON(),
          deviceLabel: isMobile ? 'Admin Mobile' : 'Admin Desktop',
        },
      });

      setPushActive(true);
      setCurrentEndpoint(sub.endpoint);
      setPushMessage('Mobile & desktop push alerts enabled!');
    } catch (err) {
      setPushMessage(err.message || 'Could not enable push notifications.');
    } finally {
      setPushBusy(false);
    }
  };

  const handleDisablePush = async () => {
    setPushBusy(true);
    setPushMessage('');
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await adminFetch('/push/unsubscribe', {
          method: 'DELETE',
          body: { endpoint: sub.endpoint },
        }).catch(() => {});
        await sub.unsubscribe().catch(() => {});
      }
      setPushActive(false);
      setCurrentEndpoint('');
      setPushMessage('Push alerts turned off on this device.');
    } finally {
      setPushBusy(false);
    }
  };

  const handleTestPush = async () => {
    setPushBusy(true);
    setPushMessage('');
    try {
      const res = await adminFetch('/push/test', {
        method: 'POST',
        body: { endpoint: currentEndpoint || undefined },
      });
      const sent = res.data?.sent ?? 0;
      setPushMessage(
        sent > 0
          ? `Test notification sent (${sent} device).`
          : 'No active push subscription found on this device.'
      );
      if (soundOn) playAlertChime();
    } catch (err) {
      setPushMessage(err.message || 'Failed to send test alert.');
    } finally {
      setPushBusy(false);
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
        {pushActive ? <BellRing className="w-4 h-4 text-forest" /> : <Bell className="w-4 h-4" />}
        {totalBadge > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#b94a3e] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
            {totalBadge > 99 ? '99+' : totalBadge}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-[320px] sm:w-[370px] max-h-[78vh] overflow-y-auto rounded-2xl bg-white border border-[#dce2da] shadow-2xl z-50">
          <div className="px-4 py-3 border-b border-[#e8ece6] flex items-center justify-between gap-2 sticky top-0 bg-white">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#123123]">
              Order &amp; Stock Alerts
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
            {/* Real Mobile / Desktop Push Notification Control Card */}
            <div className="rounded-xl bg-[#f2f6f0] border border-[#d6e0d2] p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#123123] flex items-center gap-1.5">
                  {pushActive ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                  ) : (
                    <BellRing className="w-3.5 h-3.5 text-[#123123]" />
                  )}
                  <span>Mobile Push Alerts</span>
                </span>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    pushActive
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-white text-[#5e655d] border border-[#d6ddd4]'
                  }`}
                >
                  {pushActive ? 'Active' : 'Off'}
                </span>
              </div>
              <p className="text-[11px] text-[#4e5a4d] leading-relaxed">
                Get instant phone alerts even when Admin Console is closed.
              </p>

              <div className="flex items-center gap-2">
                {pushActive ? (
                  <>
                    <button
                      type="button"
                      disabled={pushBusy}
                      onClick={handleTestPush}
                      className="flex-1 py-1.5 rounded-lg bg-[#123123] hover:bg-[#1b4733] text-white text-[11px] font-medium inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                      <Send className="w-3 h-3" />
                      <span>Send Test</span>
                    </button>
                    <button
                      type="button"
                      disabled={pushBusy}
                      onClick={handleDisablePush}
                      className="px-3 py-1.5 rounded-lg border border-[#ccd5c8] bg-white text-[#4e554d] text-[11px] font-medium"
                    >
                      Turn Off
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={pushBusy}
                    onClick={handleEnablePush}
                    className="w-full py-2 rounded-lg bg-[#123123] hover:bg-[#1b4733] text-[#e7f991] text-[11.5px] font-semibold disabled:opacity-50 transition-colors"
                  >
                    {pushBusy ? 'Enabling...' : 'Enable Mobile Push Notifications'}
                  </button>
                )}
              </div>

              {pushMessage && (
                <p className="text-[10.5px] text-[#2d4030] font-medium">{pushMessage}</p>
              )}
            </div>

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
