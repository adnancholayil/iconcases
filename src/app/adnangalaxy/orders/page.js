'use client';

import { useEffect, useState, useMemo, useRef } from 'react';
import {
  AlertCircle,
  Truck,
  Settings2,
  X,
  Plus,
  CheckCircle2,
  GripVertical,
  LayoutGrid,
  List,
  Search,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import CustomSelect from '@/components/ui/CustomSelect';
import { adminFetch } from '@/lib/adminApi';
import { formatDate, formatPrice } from '@/lib/format';

const STAGES = [
  { key: 'Confirmed', label: 'Confirmed', dot: 'bg-slate-500', tint: 'bg-[#f4f6f3]' },
  { key: 'Processing', label: 'Processing', dot: 'bg-blue-500', tint: 'bg-[#f1f5f9]' },
  { key: 'Packed', label: 'Packed', dot: 'bg-amber-500', tint: 'bg-[#f9f6ee]' },
  { key: 'Shipped', label: 'Shipped', dot: 'bg-indigo-500', tint: 'bg-[#f2f4fa]' },
  { key: 'Out for Delivery', label: 'Out for Delivery', dot: 'bg-emerald-500', tint: 'bg-[#eff7f2]' },
  { key: 'Delivered', label: 'Delivered', dot: 'bg-[#123123]', tint: 'bg-[#eef4ee]' },
  { key: 'Cancelled', label: 'Cancelled', dot: 'bg-rose-500', tint: 'bg-[#fbf2f2]' },
];

const ORDER_STATUSES = STAGES.map((s) => s.key);

const PAYMENT_STATUSES = [
  'Pending',
  'Verification Pending',
  'Paid',
  'Failed',
  'Refunded',
];

const COURIERS = [
  '',
  'Blue Dart',
  'Delhivery',
  'DTDC',
  'Xpressbees',
  'Ecom Express',
  'India Post',
  'Shadowfax',
];

function paymentBadgeClass(paymentStatus) {
  if (paymentStatus === 'Paid') return 'bg-emerald-50 text-emerald-800 border-emerald-200';
  if (paymentStatus === 'Failed') return 'bg-rose-50 text-rose-700 border-rose-200';
  if (paymentStatus === 'Refunded') return 'bg-slate-100 text-slate-700 border-slate-200';
  return 'bg-amber-50 text-amber-800 border-amber-200';
}

function statusPillClass(status) {
  if (status === 'Delivered') return 'bg-[#123123] text-[#e7f991]';
  if (status === 'Cancelled') return 'bg-rose-100 text-rose-800';
  if (status === 'Out for Delivery' || status === 'Shipped') {
    return 'bg-emerald-100 text-emerald-900';
  }
  return 'bg-[#eef2ec] text-[#123123]';
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('board'); // 'board' | 'list'
  const [searchQuery, setSearchQuery] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState({ message: '', type: 'success' });

  // Drag-and-drop state
  const [dragOrderId, setDragOrderId] = useState('');
  const [dragOverStage, setDragOverStage] = useState('');

  // Synced top + bottom horizontal scrollbars for the 7-stage Kanban board
  const topScrollRef = useRef(null);
  const boardScrollRef = useRef(null);
  const syncLockRef = useRef(false);
  const [boardScrollWidth, setBoardScrollWidth] = useState(1900);

  useEffect(() => {
    const board = boardScrollRef.current;
    if (!board) return;
    const measure = () => setBoardScrollWidth(board.scrollWidth);
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(board);
    window.addEventListener('resize', measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [orders, viewMode, searchQuery]);

  const handleTopScroll = () => {
    if (syncLockRef.current) return;
    syncLockRef.current = true;
    if (boardScrollRef.current && topScrollRef.current) {
      boardScrollRef.current.scrollLeft = topScrollRef.current.scrollLeft;
    }
    requestAnimationFrame(() => {
      syncLockRef.current = false;
    });
  };

  const handleBoardScroll = () => {
    if (syncLockRef.current) return;
    syncLockRef.current = true;
    if (topScrollRef.current && boardScrollRef.current) {
      topScrollRef.current.scrollLeft = boardScrollRef.current.scrollLeft;
    }
    requestAnimationFrame(() => {
      syncLockRef.current = false;
    });
  };

  const scrollBoardBy = (delta) => {
    boardScrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  // Tracking management modal
  const [activeOrder, setActiveOrder] = useState(null);
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [trackForm, setTrackForm] = useState({
    status: 'Confirmed',
    paymentStatus: 'Pending',
    courier: '',
    trackingId: '',
    trackingUrl: '',
    estimatedDelivery: '',
    title: '',
    location: '',
    note: '',
  });

  // Payment settings drawer
  const [showPaySettings, setShowPaySettings] = useState(false);
  const [paySettings, setPaySettings] = useState({
    codEnabled: true,
    codFee: 150,
    phonepeEnabled: true,
  });
  const [savingPay, setSavingPay] = useState(false);

  const flash = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast((t) => (t.message === message ? { message: '', type: 'success' } : t)), 2600);
  };

  const loadOrders = async () => {
    setLoading(true);
    try {
      const [ordRes, setRes] = await Promise.all([
        adminFetch('/orders'),
        adminFetch('/settings'),
      ]);
      setOrders(ordRes.data || []);
      if (setRes.data?.payments) {
        setPaySettings({
          codEnabled: setRes.data.payments.codEnabled !== false,
          codFee:
            typeof setRes.data.payments.codFee === 'number'
              ? setRes.data.payments.codFee
              : 150,
          phonepeEnabled: setRes.data.payments.phonepeEnabled !== false,
        });
      }
    } catch (err) {
      flash(err.message || 'Could not load orders', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.orderNumber?.toLowerCase().includes(q) ||
        o.shippingAddress?.fullName?.toLowerCase().includes(q) ||
        o.shippingAddress?.phone?.toLowerCase().includes(q) ||
        o.shippingAddress?.city?.toLowerCase().includes(q)
    );
  }, [orders, searchQuery]);

  const ordersByStage = useMemo(() => {
    const map = {};
    STAGES.forEach((s) => {
      map[s.key] = [];
    });
    filteredOrders.forEach((order) => {
      const key = map[order.status] ? order.status : 'Confirmed';
      map[key].push(order);
    });
    return map;
  }, [filteredOrders]);

  // Optimistic drag & drop stage transition
  const moveOrderToStage = async (orderId, targetStage) => {
    const current = orders.find((o) => o._id === orderId);
    if (!current || current.status === targetStage) return;

    const prevOrders = orders;
    // Update immediately in UI for zero-lag feel
    setOrders((list) =>
      list.map((o) => (o._id === orderId ? { ...o, status: targetStage } : o))
    );

    try {
      const res = await adminFetch(`/orders/${orderId}/status`, {
        method: 'PATCH',
        body: { status: targetStage },
      });
      if (res.data) {
        setOrders((list) => list.map((o) => (o._id === orderId ? res.data : o)));
      }
      flash(`${current.orderNumber} → ${targetStage}`);
    } catch (err) {
      setOrders(prevOrders);
      flash(err.message || 'Could not move order', 'error');
    }
  };

  const handleDragStart = (e, orderId) => {
    setDragOrderId(orderId);
    e.dataTransfer.setData('text/plain', orderId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setDragOrderId('');
    setDragOverStage('');
  };

  const handleDragOver = (e, stageKey) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverStage !== stageKey) {
      setDragOverStage(stageKey);
    }
  };

  const handleDrop = async (e, stageKey) => {
    e.preventDefault();
    const orderId = e.dataTransfer.getData('text/plain') || dragOrderId;
    setDragOrderId('');
    setDragOverStage('');
    if (!orderId) return;
    await moveOrderToStage(orderId, stageKey);
  };

  const openTrackingModal = (order) => {
    setError('');
    setShowMoreOptions(false);
    setActiveOrder(order);
    setTrackForm({
      status: order.status || 'Confirmed',
      paymentStatus: order.paymentStatus || 'Pending',
      courier: order.tracking?.courier || '',
      trackingId: order.tracking?.trackingId || '',
      trackingUrl: order.tracking?.trackingUrl || '',
      estimatedDelivery: order.tracking?.estimatedDelivery
        ? new Date(order.tracking.estimatedDelivery).toISOString().slice(0, 10)
        : '',
      title: '',
      location: '',
      note: '',
    });
  };

  const handleSaveTracking = async (e) => {
    e.preventDefault();
    if (!activeOrder) return;
    setSaving(true);
    setError('');
    try {
      const res = await adminFetch(`/orders/${activeOrder._id}/status`, {
        method: 'PATCH',
        body: {
          status: trackForm.status,
          paymentStatus: trackForm.paymentStatus,
          courier: trackForm.courier,
          trackingId: trackForm.trackingId,
          trackingUrl: trackForm.trackingUrl,
          estimatedDelivery: trackForm.estimatedDelivery || null,
          title: trackForm.title,
          location: trackForm.location,
          note: trackForm.note,
        },
      });
      if (res.data) {
        setOrders((list) =>
          list.map((o) => (o._id === activeOrder._id ? res.data : o))
        );
      } else {
        await loadOrders();
      }
      setActiveOrder(null);
      flash('Order updated');
    } catch (err) {
      setError(err.message || 'Failed to update tracking.');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePaymentSettings = async (e) => {
    e.preventDefault();
    setSavingPay(true);
    try {
      await adminFetch('/settings', {
        method: 'PATCH',
        body: {
          payments: {
            ...paySettings,
            codFee: Math.max(0, Number(paySettings.codFee) || 0),
          },
        },
      });
      setShowPaySettings(false);
      flash('Payment settings saved');
    } catch (err) {
      flash(err.message || 'Could not save payment settings', 'error');
    } finally {
      setSavingPay(false);
    }
  };

  return (
    <AdminShell
      title="Orders & Tracking"
      subtitle={`${orders.length} orders · Drag cards across stages to update customer tracking live`}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full bg-white border border-[#d6ddd4] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('board')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                viewMode === 'board'
                  ? 'bg-[#123123] text-white'
                  : 'text-[#4e574d] hover:text-[#123123]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Board
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                viewMode === 'list'
                  ? 'bg-[#123123] text-white'
                  : 'text-[#4e574d] hover:text-[#123123]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              List
            </button>
          </div>
          <button
            type="button"
            onClick={() => setShowPaySettings((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#d6ddd4] bg-white hover:border-[#123123] text-xs font-medium text-[#123123] transition-colors"
          >
            <Settings2 className="w-3.5 h-3.5" />
            Payment Settings
          </button>
        </div>
      }
    >
      {/* Floating Toast */}
      {toast.message && (
        <div
          className="fixed inset-x-4 bottom-5 sm:left-auto sm:right-5 sm:inset-x-auto z-[110] flex justify-center sm:justify-end pointer-events-none"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
          <div
            role={toast.type === 'error' ? 'alert' : 'status'}
            className={`pointer-events-auto animate-fade-up w-fit max-w-full sm:max-w-sm px-4 py-2.5 rounded-2xl sm:rounded-full text-xs font-medium shadow-lg inline-flex items-center gap-2 ${
              toast.type === 'error'
                ? 'bg-[#b94a3e] text-white'
                : 'bg-[#123123] text-[#e7f991]'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span className="leading-snug break-words min-w-0">{toast.message}</span>
          </div>
        </div>
      )}

      {/* Search Bar + Quick Board Scroll Arrows */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-[#7c857b] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search order ID, name, phone, city..."
            className="w-full h-10 pl-10 pr-4 rounded-full border border-[#d6ddd4] bg-white text-xs text-[#111311] placeholder:text-[#8c958b] focus:outline-none focus:border-[#123123]"
          />
        </div>

        {viewMode === 'board' && !loading && filteredOrders.length > 0 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollBoardBy(-320)}
              aria-label="Scroll stages left"
              className="w-9 h-9 rounded-full border border-[#d6ddd4] bg-white hover:border-[#123123] hover:text-[#123123] text-[#4e574d] flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollBoardBy(320)}
              aria-label="Scroll stages right"
              className="w-9 h-9 rounded-full border border-[#d6ddd4] bg-white hover:border-[#123123] hover:text-[#123123] text-[#4e574d] flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Collapsible Payment Settings */}
      {showPaySettings && (
        <form
          onSubmit={handleSavePaymentSettings}
          className="mb-6 bg-white rounded-2xl border border-[#d6ddd4] p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-2xl text-[#111311]">Payment &amp; COD Fee Setup</h2>
              <p className="text-xs text-[#6d766c]">
                Changes sync instantly to the checkout page.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPaySettings(false)}
              className="p-1.5 rounded-full hover:bg-[#f4f6f3]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#3b433b] mb-1">
                COD Handling Fee (₹)
              </label>
              <input
                type="number"
                min={0}
                value={paySettings.codFee}
                onChange={(e) => setPaySettings((p) => ({ ...p, codFee: e.target.value }))}
                className="w-full h-10 px-3.5 rounded-xl border border-[#d6ddd4] text-sm focus:outline-none focus:border-[#123123]"
              />
            </div>
            <div className="flex flex-col justify-end text-xs text-[#646d63] pb-1">
              Online payments use <strong className="text-[#5f259f]">PhonePe Payment Gateway</strong> (set `PHONEPE_MERCHANT_ID` &amp; `PHONEPE_SALT_KEY` in `backend/.env` for live redirects).
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#eef1ec]">
            <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#2f372f]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={paySettings.phonepeEnabled}
                  onChange={(e) =>
                    setPaySettings((p) => ({ ...p, phonepeEnabled: e.target.checked }))
                  }
                />
                Online Payment (PhonePe PG)
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={paySettings.codEnabled}
                  onChange={(e) => setPaySettings((p) => ({ ...p, codEnabled: e.target.checked }))}
                />
                Cash on Delivery
              </label>
            </div>
            <button
              type="submit"
              disabled={savingPay}
              className="px-6 py-2 rounded-full bg-[#123123] hover:bg-[#1b4733] text-white text-xs font-medium disabled:opacity-60"
            >
              {savingPay ? 'Saving...' : 'Save Payment Settings'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-[#6b736a]">Loading orders...</p>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#e3e8e1] p-12 text-center text-sm text-[#6b736a]">
          {orders.length === 0 ? 'No customer orders yet.' : 'No orders match your search.'}
        </div>
      ) : viewMode === 'board' ? (
        /* 7-STAGE DRAG & DROP KANBAN BOARD — Top synced scrollbar + viewport-fitted columns */
        <div className="space-y-2">
          {/* Always-visible Top Horizontal Scrollbar */}
          <div
            ref={topScrollRef}
            onScroll={handleTopScroll}
            aria-label="Stages horizontal scroll"
            className="sticky top-[73px] z-20 overflow-x-auto overflow-y-hidden h-3 rounded-full bg-[#e6ece4]/80 backdrop-blur-sm"
          >
            <div style={{ width: `${boardScrollWidth}px`, height: '1px' }} />
          </div>

          <div
            ref={boardScrollRef}
            onScroll={handleBoardScroll}
            className="overflow-x-auto overflow-y-hidden pb-3 -mx-1 px-1"
          >
            <div className="flex gap-3.5 min-w-max items-stretch">
              {STAGES.map((stage) => {
                const stageOrders = ordersByStage[stage.key] || [];
                const isDropActive = dragOverStage === stage.key;

                return (
                  <div
                    key={stage.key}
                    onDragOver={(e) => handleDragOver(e, stage.key)}
                    onDragLeave={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget)) {
                        setDragOverStage((prev) => (prev === stage.key ? '' : prev));
                      }
                    }}
                    onDrop={(e) => handleDrop(e, stage.key)}
                    className={`w-[258px] shrink-0 rounded-2xl p-2.5 flex flex-col gap-2.5 border transition-all max-h-[calc(100vh-235px)] min-h-[300px] ${
                      isDropActive
                        ? 'border-[#123123] bg-[#eaf1e8] ring-2 ring-[#123123]/20'
                        : `border-[#e2e8e0] ${stage.tint}`
                    }`}
                  >
                    {/* Column Header (stays pinned inside column) */}
                    <div className="px-1.5 py-1 flex items-center justify-between gap-2 shrink-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${stage.dot}`} />
                        <h3 className="text-[12px] font-semibold text-[#182119] truncate">
                          {stage.label}
                        </h3>
                      </div>
                      <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-white border border-[#dfe5dc] text-[10.5px] font-semibold text-[#3f493e] flex items-center justify-center">
                        {stageOrders.length}
                      </span>
                    </div>

                    {/* Internally scrollable column cards */}
                    <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-2 pr-0.5">
                    {stageOrders.length === 0 ? (
                      <div
                        className={`rounded-xl border border-dashed px-3 py-6 text-center text-[11px] transition-colors ${
                          isDropActive
                            ? 'border-[#123123] text-[#123123] font-medium'
                            : 'border-[#cfd7cc] text-[#8a9389]'
                        }`}
                      >
                        Drop order here
                      </div>
                    ) : (
                      stageOrders.map((order) => {
                        const firstItem = order.items?.[0];
                        const extraCount = Math.max(0, (order.items?.length || 0) - 1);
                        const isDragging = dragOrderId === order._id;

                        return (
                          <article
                            key={order._id}
                            draggable
                            onDragStart={(e) => handleDragStart(e, order._id)}
                            onDragEnd={handleDragEnd}
                            onClick={() => openTrackingModal(order)}
                            className={`group rounded-xl bg-white border p-3 cursor-grab active:cursor-grabbing transition-all select-none ${
                              isDragging
                                ? 'opacity-45 scale-[0.97] border-[#123123] shadow-lg'
                                : 'border-[#e1e6de] hover:border-[#123123]/45 hover:shadow-sm'
                            }`}
                          >
                            {/* Top Row: Grip + Order ID + Price */}
                            <div className="flex items-center justify-between gap-1.5">
                              <div className="flex items-center gap-1 min-w-0">
                                <GripVertical className="w-3.5 h-3.5 text-[#a0a99f] group-hover:text-[#123123] shrink-0" />
                                <span className="font-mono text-[11.5px] font-bold text-[#123123] truncate">
                                  {order.orderNumber}
                                </span>
                              </div>
                              <span className="text-[12px] font-semibold text-[#111311] tabular-nums shrink-0">
                                {formatPrice(order.totalPrice)}
                              </span>
                            </div>

                            {/* Customer Name + Payment Tag */}
                            <div className="mt-1.5 flex items-center justify-between gap-2">
                              <p className="text-[11.5px] font-medium text-[#2c342c] truncate">
                                {order.shippingAddress?.fullName || 'Customer'}
                              </p>
                              <span
                                className={`px-1.5 py-0.5 rounded-md border text-[9.5px] font-semibold shrink-0 ${paymentBadgeClass(
                                  order.paymentStatus
                                )}`}
                              >
                                {order.paymentGateway === 'cod'
                                  ? 'COD'
                                  : order.paymentStatus || 'Pending'}
                              </span>
                            </div>

                            {/* Compact Item Thumb */}
                            {firstItem && (
                              <div className="mt-2 pt-2 border-t border-[#f0f3ee] flex items-center gap-2">
                                <img
                                  src={firstItem.image}
                                  alt={firstItem.name}
                                  draggable={false}
                                  className="w-7 h-7 rounded-md bg-[#f4f6f3] p-0.5 object-contain shrink-0"
                                />
                                <p className="text-[10.5px] text-[#5e685d] truncate flex-1">
                                  {firstItem.name} ×{firstItem.quantity}
                                  {extraCount > 0 ? ` +${extraCount}` : ''}
                                </p>
                              </div>
                            )}

                            {/* Footer: City + Date / AWB */}
                            <div className="mt-2 flex items-center justify-between gap-2 text-[10px] text-[#7c857b]">
                              <span className="truncate">
                                {order.shippingAddress?.city || 'India'}
                              </span>
                              <span className="shrink-0 font-mono">
                                {order.tracking?.trackingId
                                  ? order.tracking.trackingId
                                  : new Date(order.createdAt).toLocaleDateString('en-IN', {
                                      day: 'numeric',
                                      month: 'short',
                                    })}
                              </span>
                            </div>
                          </article>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
            </div>
          </div>
        </div>
      ) : (
        /* CLASSIC LIST VIEW */
        <div className="space-y-3.5">
          {filteredOrders.map((order) => (
            <div key={order._id} className="bg-white rounded-2xl border border-[#e3e8e1] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[#eef1ec]">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-mono text-sm font-semibold text-[#123123]">
                      {order.orderNumber}
                    </p>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${statusPillClass(
                        order.status
                      )}`}
                    >
                      {order.status}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold ${paymentBadgeClass(
                        order.paymentStatus
                      )}`}
                    >
                      {order.paymentStatus || 'Pending'}
                    </span>
                  </div>
                  <p className="text-xs text-[#6d766c] mt-1">
                    {formatDate(order.createdAt)} · {order.shippingAddress?.fullName} ·{' '}
                    <span className="font-mono">{order.shippingAddress?.phone || 'No phone'}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => openTrackingModal(order)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#123123] hover:bg-[#1b4733] text-white text-xs font-medium transition-colors"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    Manage
                  </button>
                  <span className="text-base font-semibold text-[#123123] tabular-nums">
                    {formatPrice(order.totalPrice)}
                  </span>
                </div>
              </div>

              <div className="pt-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap gap-2">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${item.product}-${idx}`}
                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#f4f6f3]"
                    >
                      <img src={item.image} alt={item.name} className="w-7 h-7 object-contain" />
                      <span className="font-medium text-[#111311]">
                        {item.name} ×{item.quantity}
                      </span>
                    </div>
                  ))}
                </div>
                <span className="text-[#646d63]">
                  {order.shippingAddress?.city}, {order.shippingAddress?.state} · {order.paymentMethod}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SIMPLIFIED MANAGE TRACKING MODAL */}
      {activeOrder && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="absolute inset-0 bg-[#0b1a12]/60 backdrop-blur-[2px]"
            onClick={() => setActiveOrder(null)}
          />
          <form
            onSubmit={handleSaveTracking}
            className="relative w-full max-w-[520px] max-h-[90vh] bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-[#eef1ec] flex items-center justify-between shrink-0">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#123123] font-semibold">
                  Order Tracking Control
                </p>
                <h2 className="font-mono text-lg font-bold text-[#111311]">
                  {activeOrder.orderNumber}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveOrder(null)}
                className="w-8 h-8 rounded-full bg-[#f4f6f3] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-5">
              {error && (
                <div className="px-3.5 py-2.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium">
                  {error}
                </div>
              )}

              {/* 1-Tap Order Status Pills */}
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] font-semibold text-[#646e63] mb-2">
                  Order Status
                </label>
                <div className="flex flex-wrap gap-2">
                  {ORDER_STATUSES.map((st) => {
                    const selected = trackForm.status === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setTrackForm((f) => ({ ...f, status: st }))}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                          selected
                            ? st === 'Cancelled'
                              ? 'bg-rose-600 text-white border-rose-600'
                              : 'bg-[#123123] text-white border-[#123123]'
                            : 'bg-white text-[#40493f] border-[#d6ddd4] hover:border-[#123123]'
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Payment & Delivery Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#3b433b] mb-1">
                    Payment Status
                  </label>
                  <CustomSelect
                    value={trackForm.paymentStatus}
                    onChange={(val) =>
                      setTrackForm((f) => ({ ...f, paymentStatus: val }))
                    }
                    options={PAYMENT_STATUSES}
                    ariaLabel="Payment status"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3b433b] mb-1">
                    Expected Delivery
                  </label>
                  <input
                    type="date"
                    value={trackForm.estimatedDelivery}
                    onChange={(e) =>
                      setTrackForm((f) => ({ ...f, estimatedDelivery: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-xl border border-[#d6ddd4] bg-white text-sm focus:outline-none focus:border-[#123123]"
                  />
                </div>
              </div>

              {/* Courier & AWB */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#3b433b] mb-1">
                    Courier
                  </label>
                  <CustomSelect
                    value={trackForm.courier}
                    onChange={(val) => setTrackForm((f) => ({ ...f, courier: val }))}
                    options={COURIERS.map((c) => ({
                      value: c,
                      label: c || 'Select courier...',
                    }))}
                    placeholder="Select courier..."
                    ariaLabel="Courier partner"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3b433b] mb-1">
                    Tracking / AWB ID
                  </label>
                  <input
                    value={trackForm.trackingId}
                    onChange={(e) => setTrackForm((f) => ({ ...f, trackingId: e.target.value }))}
                    placeholder="Optional AWB number"
                    className="w-full h-10 px-3 rounded-xl border border-[#d6ddd4] text-sm font-mono focus:outline-none focus:border-[#123123]"
                  />
                </div>
              </div>

              {/* Collapsible Optional Fields */}
              <div className="pt-2 border-t border-[#eef1ec]">
                <button
                  type="button"
                  onClick={() => setShowMoreOptions((v) => !v)}
                  className="text-xs font-medium text-[#123123] hover:underline inline-flex items-center gap-1.5"
                >
                  <Plus
                    className={`w-3.5 h-3.5 transition-transform ${
                      showMoreOptions ? 'rotate-45' : ''
                    }`}
                  />
                  {showMoreOptions
                    ? 'Hide note & tracking link'
                    : 'Add note, hub location or tracking link'}
                </button>

                {showMoreOptions && (
                  <div className="mt-3.5 space-y-3">
                    <div>
                      <label className="block text-xs font-medium text-[#3b433b] mb-1">
                        Tracking URL
                      </label>
                      <input
                        type="url"
                        value={trackForm.trackingUrl}
                        onChange={(e) =>
                          setTrackForm((f) => ({ ...f, trackingUrl: e.target.value }))
                        }
                        placeholder="https://delhivery.com/track/..."
                        className="w-full h-10 px-3 rounded-xl border border-[#d6ddd4] text-xs focus:outline-none focus:border-[#123123]"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        value={trackForm.title}
                        onChange={(e) => setTrackForm((f) => ({ ...f, title: e.target.value }))}
                        placeholder="Update title (optional)"
                        className="w-full h-10 px-3 rounded-xl border border-[#d6ddd4] text-xs focus:outline-none focus:border-[#123123]"
                      />
                      <input
                        value={trackForm.location}
                        onChange={(e) =>
                          setTrackForm((f) => ({ ...f, location: e.target.value }))
                        }
                        placeholder="City / Hub (e.g. Kochi)"
                        className="w-full h-10 px-3 rounded-xl border border-[#d6ddd4] text-xs focus:outline-none focus:border-[#123123]"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={trackForm.note}
                      onChange={(e) => setTrackForm((f) => ({ ...f, note: e.target.value }))}
                      placeholder="Short note for customer..."
                      className="w-full p-3 rounded-xl border border-[#d6ddd4] text-xs focus:outline-none focus:border-[#123123]"
                    />
                  </div>
                )}
              </div>

              {(activeOrder.tracking?.updates || []).length > 0 && (
                <div className="pt-3 border-t border-[#eef1ec]">
                  <p className="text-[10.5px] uppercase tracking-[0.14em] font-semibold text-[#747e73] mb-2">
                    Recent Updates
                  </p>
                  <div className="space-y-1.5 max-h-28 overflow-y-auto pr-1">
                    {[...activeOrder.tracking.updates].reverse().map((u, i) => (
                      <div
                        key={i}
                        className="text-[11.5px] flex items-center justify-between gap-2 text-[#4c564b]"
                      >
                        <span className="truncate">
                          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#123123] mr-2 align-middle" />
                          <strong className="text-[#111311] font-medium">{u.title}</strong>
                          {u.location ? ` · ${u.location}` : ''}
                        </span>
                        <span className="shrink-0 text-[10.5px] text-[#7d867c]">
                          {new Date(u.timestamp).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                          })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-[#eef1ec] bg-[#fafbf9] space-y-2.5 shrink-0">
              {error && (
                <p
                  role="alert"
                  className="px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium"
                >
                  {error}
                </p>
              )}
              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveOrder(null)}
                  className="px-5 py-2 rounded-full border border-[#d6ddd4] text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 rounded-full bg-[#123123] hover:bg-[#1b4733] text-white text-xs font-medium disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Update'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
