'use client';

import Link from 'next/link';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
  Package,
  PackageCheck,
  Search,
  Truck,
  XCircle,
} from 'lucide-react';
import { trackOrder, trackOrdersByPhone } from '@/lib/api';
import { formatPrice } from '@/lib/format';
import { getCustomerPhone } from '@/lib/storage';
import OrderRequestBox from '@/components/order/OrderRequestBox';

const STEPS = [
  { key: 'Confirmed', label: 'Confirmed', icon: Check },
  { key: 'Shipped', label: 'Shipped', icon: Truck },
  { key: 'Out for Delivery', label: 'Out for delivery', icon: MapPin },
  { key: 'Delivered', label: 'Delivered', icon: PackageCheck },
];

function getStepIndex(status) {
  const normalized =
    status === 'Processing'
      ? 'Confirmed'
      : status === 'Packed'
        ? 'Shipped'
        : status;
  const idx = STEPS.findIndex((s) => s.key === normalized);
  return idx === -1 ? 0 : idx;
}

function cleanTenDigits(val) {
  let d = String(val || '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return d.slice(0, 10);
}

function formatDateTime(value) {
  if (!value) return '';
  return new Date(value).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function formatDeliveryDate(value) {
  if (!value) return '3–5 business days';
  return new Date(value).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const initialOrder = searchParams.get('order') || '';

  const [phoneInput, setPhoneInput] = useState('');

  useEffect(() => {
    const applySaved = () => {
      const saved = getCustomerPhone();
      if (saved) setPhoneInput((prev) => prev || saved);
    };
    applySaved();
    window.addEventListener('icon:phone-change', applySaved);
    return () => window.removeEventListener('icon:phone-change', applySaved);
  }, []);
  const [matchedOrders, setMatchedOrders] = useState([]);
  const [order, setOrder] = useState(null);
  const [showLookup, setShowLookup] = useState(!initialOrder);
  const [loading, setLoading] = useState(Boolean(initialOrder));
  const [error, setError] = useState('');
  const [copiedKey, setCopiedKey] = useState('');

  const lookupByOrderParam = async (ordNo) => {
    const cleanOrd = String(ordNo || '').trim().toUpperCase();
    if (!cleanOrd) return;
    setLoading(true);
    setError('');
    try {
      const res = await trackOrder(cleanOrd, '');
      setOrder(res.data);
      setMatchedOrders([res.data]);
      setShowLookup(false);
    } catch (err) {
      setOrder(null);
      setMatchedOrders([]);
      setShowLookup(true);
      setError('Enter your 10-digit mobile number to view your order status.');
    } finally {
      setLoading(false);
    }
  };

  const lookupByPhone = async (rawPhone) => {
    const digits = cleanTenDigits(rawPhone);
    if (!digits) {
      setError('Please enter your 10-digit mobile number.');
      setTimeout(() => document.getElementById('tr-phone')?.focus(), 40);
      return;
    }
    if (!/^[6-9]\d{9}$/.test(digits)) {
      setError(
        digits.length < 10
          ? `Enter all 10 digits (${digits.length}/10 entered).`
          : 'Enter a valid Indian mobile number starting with 6, 7, 8, or 9.'
      );
      setTimeout(() => document.getElementById('tr-phone')?.focus(), 40);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await trackOrdersByPhone(digits);
      const list = Array.isArray(res.data) ? res.data : [];
      setMatchedOrders(list);
      if (list.length === 1) {
        setOrder(list[0]);
        setShowLookup(false);
      } else {
        setOrder(null);
        setShowLookup(false);
      }
    } catch (err) {
      setOrder(null);
      setMatchedOrders([]);
      setShowLookup(true);
      setError(err.message || 'No orders found for this mobile number.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrder) {
      lookupByOrderParam(initialOrder);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialOrder]);

  const handleSubmit = (e) => {
    e.preventDefault();
    lookupByPhone(phoneInput);
  };

  const handleCopy = (key, text) => {
    if (!text) return;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 1800);
  };

  const activeIdx = order ? getStepIndex(order.status) : 0;
  const isCancelled = order?.status === 'Cancelled';
  const updates = [...(order?.tracking?.updates || [])].reverse();
  const totalItems = order
    ? order.items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;
  const progressPct =
    STEPS.length > 1 ? (activeIdx / (STEPS.length - 1)) * 100 : 0;

  return (
    <div className="mx-auto max-w-[920px] px-4 sm:px-6 md:px-8 pt-[112px] sm:pt-[124px] md:pt-[132px] pb-20">
      {/* Clean Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-forest font-semibold mb-1.5">
            Order Tracking
          </p>
          <h1 className="font-serif text-[36px] sm:text-[46px] leading-none text-[#111311]">
            {order ? 'Shipment status' : matchedOrders.length > 1 ? 'Your orders' : 'Track your order'}
          </h1>
        </div>

        {(order || matchedOrders.length > 0) && (
          <div className="flex items-center gap-4 self-start sm:self-auto">
            {order && matchedOrders.length > 1 && (
              <button
                type="button"
                onClick={() => setOrder(null)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#555e55] hover:text-forest"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                All orders ({matchedOrders.length})
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowLookup((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-medium text-forest hover:underline"
            >
              {showLookup ? 'Hide search' : 'Track another number'}
              {showLookup ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        )}
      </div>

      {/* Simple Single-Field Lookup Card (Mobile Number Only — No Order ID needed) */}
      {showLookup && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-2xl bg-[#f5f7f4] border border-[#e2e7df] p-5 sm:p-6 mb-6"
        >
          <label
            htmlFor="tr-phone"
            className="block text-[12px] font-medium text-[#2f372f] mb-2"
          >
            Mobile Number used at checkout
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 flex items-center">
              <span className="absolute left-3.5 text-[13px] font-semibold text-forest border-r border-[#dde3db] pr-2.5 select-none">
                +91
              </span>
              <input
                id="tr-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                maxLength={10}
                aria-invalid={Boolean(error)}
                value={phoneInput}
                onChange={(e) => {
                  setPhoneInput(cleanTenDigits(e.target.value));
                  if (error) setError('');
                }}
                placeholder="Enter 10-digit mobile number"
                className={`w-full h-12 pl-[58px] pr-4 rounded-xl border bg-white text-[14px] tabular-nums text-[#111311] placeholder:text-[#969e95] focus:outline-none focus:ring-2 transition-colors ${
                  error
                    ? 'border-[#b94a3e] ring-1 ring-[#b94a3e]/20 focus:border-[#b94a3e] focus:ring-[#b94a3e]/15'
                    : 'border-[#d6dcd4] focus:border-forest focus:ring-forest/10'
                }`}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="h-12 px-8 rounded-full bg-forest hover:bg-forest-light text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors shrink-0 disabled:opacity-60"
            >
              <Search className="w-4 h-4" />
              <span>{loading ? 'Finding...' : 'Track Order'}</span>
            </button>
          </div>

          <p className="mt-2.5 text-[11.5px] text-[#6d766c]">
            No order code needed — we&apos;ll automatically show all orders linked to your number.
          </p>

          {error && (
            <p
              role="alert"
              className="mt-3 flex items-start gap-2 px-3.5 py-2.5 rounded-xl bg-[#b94a3e]/10 border border-[#b94a3e]/25 text-[#9c372d] text-xs font-medium"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </p>
          )}
        </form>
      )}

      {/* Loading Skeleton */}
      {loading && !order && (
        <div className="rounded-2xl border border-[#e4e9e2] bg-white p-6 space-y-4 animate-pulse">
          <div className="h-6 w-48 bg-[#eef1ec] rounded-lg" />
          <div className="h-4 w-64 bg-[#f2f4f0] rounded-lg" />
          <div className="h-14 w-full bg-[#f5f7f3] rounded-xl mt-4" />
        </div>
      )}

      {/* Multiple Orders Picker */}
      {!order && !loading && matchedOrders.length > 1 && (
        <div className="space-y-3 mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5e685d]">
            {matchedOrders.length} orders found for +91 {phoneInput}
          </p>
          {matchedOrders.map((ord) => {
            const qty = (ord.items || []).reduce((s, it) => s + it.quantity, 0);
            return (
              <button
                key={ord._id || ord.orderNumber}
                type="button"
                onClick={() => setOrder(ord)}
                className="w-full text-left rounded-2xl border border-[#e2e7df] hover:border-forest bg-white px-4 py-4 flex items-center justify-between gap-3 transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {ord.items?.[0]?.image && (
                    <img
                      src={ord.items[0].image}
                      alt={ord.items[0].name}
                      className="w-12 h-12 rounded-xl bg-[#f5f7f3] p-1 object-contain shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-[#111311] truncate">
                        {ord.items?.[0]?.name || 'Order'}
                        {ord.items?.length > 1 ? ` +${ord.items.length - 1} more` : ''}
                      </p>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${
                          ord.status === 'Cancelled'
                            ? 'bg-badge-sale/10 text-badge-sale'
                            : ord.status === 'Delivered'
                              ? 'bg-forest text-limepill'
                              : 'bg-[#eef3ec] text-forest'
                        }`}
                      >
                        {ord.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#646e63] mt-0.5 truncate">
                      <span className="font-mono">{ord.orderNumber}</span> · {qty}{' '}
                      {qty === 1 ? 'item' : 'items'} · {formatDateTime(ord.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-sm font-semibold text-forest tabular-nums">
                    {formatPrice(ord.totalPrice)}
                  </span>
                  <ArrowRight className="w-4 h-4 text-[#747e73]" />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* ACTIVE SHIPMENT TRACKING VIEW */}
      {order && (
        <div className="space-y-5">
          {/* Main Status + Stepper Card */}
          <div className="rounded-2xl sm:rounded-[22px] border border-[#e2e7df] bg-white p-5 sm:p-7">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-5 border-b border-[#edf1eb]">
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#667065] font-semibold">
                  {order.status === 'Delivered'
                    ? 'Delivered'
                    : isCancelled
                      ? 'Cancelled'
                      : 'Arriving by'}
                </p>
                <p className="text-xl sm:text-2xl font-semibold text-[#111311] mt-0.5 leading-tight">
                  {isCancelled
                    ? 'Order cancelled'
                    : formatDeliveryDate(order.tracking?.estimatedDelivery)}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5e685d]">
                  <button
                    type="button"
                    onClick={() => handleCopy('order', order.orderNumber)}
                    className="inline-flex items-center gap-1 font-mono font-semibold text-forest hover:underline"
                  >
                    {order.orderNumber}
                    <Copy className="w-3 h-3" />
                    {copiedKey === 'order' && (
                      <span className="font-sans text-[10.5px] font-medium">Copied</span>
                    )}
                  </button>
                  <span>·</span>
                  <span>
                    {totalItems} {totalItems === 1 ? 'item' : 'items'}
                  </span>
                  <span>·</span>
                  <span>Placed {formatDateTime(order.createdAt)}</span>
                </div>
              </div>

              <span
                className={`self-start px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide ${
                  isCancelled
                    ? 'bg-badge-sale/10 text-badge-sale'
                    : order.status === 'Delivered'
                      ? 'bg-forest text-limepill'
                      : 'bg-[#eef3ec] text-forest'
                }`}
              >
                {order.status}
              </span>
            </div>

            {isCancelled ? (
              <div className="mt-5 rounded-xl bg-badge-sale/10 border border-badge-sale/20 p-4 flex items-start gap-3 text-badge-sale">
                <XCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm leading-relaxed">
                  <p className="font-semibold">This order was cancelled.</p>
                  <p className="opacity-85 mt-0.5">
                    Any prepaid amount will be refunded to the original payment method.
                  </p>
                </div>
              </div>
            ) : (
              <>
                {/* Desktop / Tablet horizontal stepper */}
                <div className="hidden sm:block mt-7 mb-2 relative">
                  <div
                    className="absolute top-[18px] h-[3px] bg-[#e6ebe4] rounded-full"
                    style={{
                      left: `calc(100% / ${STEPS.length * 2})`,
                      right: `calc(100% / ${STEPS.length * 2})`,
                    }}
                  >
                    <div
                      className="h-full bg-forest rounded-full transition-all duration-500"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-4 relative">
                    {STEPS.map((step, idx) => {
                      const done = idx <= activeIdx;
                      const current = idx === activeIdx;
                      const Icon = step.icon;
                      return (
                        <div
                          key={step.key}
                          className="flex flex-col items-center text-center px-1"
                        >
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                              current
                                ? 'bg-forest text-limepill shadow-[0_0_0_5px_#e9f0e7]'
                                : done
                                  ? 'bg-forest text-white'
                                  : 'bg-[#f0f3ee] text-[#98a196]'
                            }`}
                          >
                            <Icon className="w-4 h-4 stroke-[2]" />
                          </div>
                          <span
                            className={`mt-2.5 text-[11.5px] leading-tight ${
                              current
                                ? 'font-semibold text-forest'
                                : done
                                  ? 'font-medium text-[#1b221c]'
                                  : 'font-normal text-[#8e978d]'
                            }`}
                          >
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Mobile vertical stepper */}
                <div className="sm:hidden mt-5 space-y-0">
                  {STEPS.map((step, idx) => {
                    const done = idx <= activeIdx;
                    const current = idx === activeIdx;
                    const isLast = idx === STEPS.length - 1;
                    const Icon = step.icon;
                    return (
                      <div key={step.key} className="flex items-start gap-3.5">
                        <div className="flex flex-col items-center">
                          <div
                            className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                              current
                                ? 'bg-forest text-limepill shadow-[0_0_0_4px_#e9f0e7]'
                                : done
                                  ? 'bg-forest text-white'
                                  : 'bg-[#f0f3ee] text-[#9aa398]'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5 stroke-[2.2]" />
                          </div>
                          {!isLast && (
                            <span
                              className={`w-[2px] h-5 my-0.5 ${
                                idx < activeIdx ? 'bg-forest' : 'bg-[#e6ebe4]'
                              }`}
                            />
                          )}
                        </div>
                        <span
                          className={`text-[13px] pt-1 ${
                            current
                              ? 'font-semibold text-forest'
                              : done
                                ? 'font-medium text-[#111311]'
                                : 'text-[#8e978d]'
                          }`}
                        >
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {(order.tracking?.courier || order.tracking?.trackingId) && (
              <div className="mt-6 pt-4 border-t border-[#edf1eb] flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                  {order.tracking.courier && (
                    <div>
                      <span className="text-[10.5px] uppercase tracking-wider text-[#6e776d] block">
                        Courier
                      </span>
                      <span className="font-semibold text-[#111311]">
                        {order.tracking.courier}
                      </span>
                    </div>
                  )}
                  {order.tracking.trackingId && (
                    <div>
                      <span className="text-[10.5px] uppercase tracking-wider text-[#6e776d] block">
                        Tracking ID
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy('awb', order.tracking.trackingId)}
                        className="inline-flex items-center gap-1.5 font-mono font-semibold text-forest hover:underline"
                      >
                        {order.tracking.trackingId}
                        <Copy className="w-3 h-3" />
                        {copiedKey === 'awb' && (
                          <span className="font-sans text-[10px]">Copied</span>
                        )}
                      </button>
                    </div>
                  )}
                </div>
                {order.tracking.trackingUrl && (
                  <a
                    href={order.tracking.trackingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#f2f5f0] hover:bg-forest hover:text-white text-forest text-xs font-medium transition-colors"
                  >
                    Courier Site
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Bottom 2-Column Details */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <div className="md:col-span-7 rounded-2xl border border-[#e2e7df] bg-white p-5 sm:p-6">
              <h2 className="text-sm font-semibold text-[#111311] mb-4">Updates</h2>
              {updates.length === 0 ? (
                <p className="text-xs text-[#6d766c]">
                  Shipment updates will appear here as your order moves.
                </p>
              ) : (
                <ol className="space-y-5">
                  {updates.map((upd, idx) => {
                    const isFirst = idx === 0;
                    const isLast = idx === updates.length - 1;
                    return (
                      <li key={idx} className="flex gap-3.5">
                        <div className="flex flex-col items-center pt-1 shrink-0">
                          <span
                            className={`w-2.5 h-2.5 rounded-full ${
                              isFirst
                                ? 'bg-forest shadow-[0_0_0_4px_#e8efe6]'
                                : 'bg-[#c0c8be]'
                            }`}
                          />
                          {!isLast && (
                            <span className="w-[1.5px] flex-1 bg-[#e5eae3] mt-1.5 min-h-[24px]" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0 pb-1">
                          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-3">
                            <p className="text-[13.5px] font-semibold text-[#111311]">
                              {upd.title}
                            </p>
                            <span className="text-[11px] text-[#757f74] shrink-0">
                              {formatDateTime(upd.timestamp)}
                            </span>
                          </div>
                          {upd.location && (
                            <p className="text-xs font-medium text-forest mt-0.5">
                              {upd.location}
                            </p>
                          )}
                          {upd.note && (
                            <p className="text-xs text-[#5d665c] mt-0.5 leading-relaxed">
                              {upd.note}
                            </p>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>

            <div className="md:col-span-5 rounded-2xl bg-[#f5f7f4] border border-[#e2e7df] p-5 sm:p-6 space-y-5">
              <div>
                <h2 className="text-sm font-semibold text-[#111311] mb-3.5">
                  Order details
                </h2>
                <ul className="space-y-3">
                  {order.items.map((item, idx) => (
                    <li key={idx} className="flex items-center gap-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-12 h-12 rounded-xl bg-white border border-[#e6ebe4] p-1 object-contain shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-[#111311] truncate">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-[#666f65] truncate">
                          {item.deviceModel}
                          {item.colorName ? ` · ${item.colorName}` : ''} · ×{item.quantity}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-[#111311] tabular-nums">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[#e0e6dd] space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#646e63]">Subtotal</span>
                  <span className="tabular-nums">{formatPrice(order.subtotal)}</span>
                </div>
                {order.discountAmount > 0 && (
                  <div className="flex justify-between text-forest font-medium">
                    <span>Discount ({order.discountCode})</span>
                    <span className="tabular-nums">−{formatPrice(order.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#646e63]">Shipping</span>
                  <span className="tabular-nums">
                    {order.shippingPrice === 0 ? 'Free' : formatPrice(order.shippingPrice)}
                  </span>
                </div>
                {order.codFee > 0 && (
                  <div className="flex justify-between text-amber-800">
                    <span>COD Handling Fee</span>
                    <span className="tabular-nums">+{formatPrice(order.codFee)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-semibold text-[#111311] pt-2.5 border-t border-[#e0e6dd]">
                  <span>Total</span>
                  <span className="text-forest tabular-nums">
                    {formatPrice(order.totalPrice)}
                  </span>
                </div>
              </div>

              <div className="pt-3.5 border-t border-[#e0e6dd] text-xs text-[#545e53] space-y-1">
                <p className="font-semibold text-[#111311]">
                  {order.paymentMethod} · {order.paymentStatus}
                </p>
                <p className="pt-2 font-medium text-[#111311]">
                  {order.shippingAddress?.fullName}
                </p>
                <p className="leading-relaxed">
                  {order.shippingAddress?.address
                    ? `${order.shippingAddress.address}${order.shippingAddress.landmark ? `, ${order.shippingAddress.landmark}` : ''}, `
                    : ''}
                  {order.shippingAddress?.city}, {order.shippingAddress?.state}{' '}
                  {order.shippingAddress?.postalCode}
                </p>
                <p className="font-mono text-[11.5px] text-[#3a4339]">
                  {order.shippingAddress?.phone}
                </p>
              </div>

              <OrderRequestBox
                order={order}
                phone={phoneInput}
                onOrderUpdated={(updated) => setOrder(updated)}
              />
            </div>
          </div>
        </div>
      )}

      {!order && !loading && matchedOrders.length === 0 && (
        <p className="text-center text-xs text-[#6d766c] pt-2">
          Still looking for your case?{' '}
          <Link href="/shop" className="font-semibold text-forest hover:underline">
            Continue shopping
          </Link>
        </p>
      )}
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg px-5 pt-40 pb-24 text-center text-sm text-[#6b6e6a]">
          Loading order tracker...
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  );
}
