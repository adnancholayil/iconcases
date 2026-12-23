'use client';

import { useEffect, useState, useMemo, useRef } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileText,
  GripVertical,
  LayoutGrid,
  List,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Printer,
  Receipt,
  Search,
  Send,
  Settings2,
  Truck,
  X,
} from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import { BoardSkeleton, TableSkeleton } from '@/components/admin/AdminSkeleton';
import CustomSelect from '@/components/ui/CustomSelect';
import { adminFetch } from '@/lib/adminApi';
import { formatDate, formatPrice } from '@/lib/format';
import {
  buildDigitalBillText,
  buildWhatsAppBillUrl,
  downloadDigitalBill,
  exportOrdersCsv,
  printA4Invoice,
  printThermalBill,
} from '@/lib/orderBill';

const STAGES = [
  { key: 'Confirmed', label: 'Confirmed', dot: 'bg-slate-500', tint: 'bg-[#f4f6f3]' },
  { key: 'Shipped', label: 'Shipped', dot: 'bg-indigo-500', tint: 'bg-[#f2f4fa]' },
  { key: 'Out for Delivery', label: 'Out for Delivery', dot: 'bg-emerald-500', tint: 'bg-[#eff7f2]' },
  { key: 'Delivered', label: 'Delivered', dot: 'bg-[#123123]', tint: 'bg-[#eef4ee]' },
  { key: 'Cancelled', label: 'Cancelled', dot: 'bg-rose-500', tint: 'bg-[#fbf2f2]' },
];

const ORDER_STATUSES = STAGES.map((s) => s.key);
const PAYMENT_STATUSES = ['Pending', 'Verification Pending', 'Paid', 'Failed', 'Refunded'];
const COURIERS = ['Delhivery', 'BlueDart', 'DTDC', 'India Post', 'Ekart', 'Xpressbees', 'Self Delivery'];

function statusPillClass(status) {
  if (status === 'Delivered') return 'bg-[#123123] text-[#e7f991]';
  if (status === 'Cancelled') return 'bg-rose-100 text-rose-800';
  if (status === 'Shipped' || status === 'Out for Delivery') return 'bg-[#e8f4ec] text-[#123123]';
  return 'bg-[#eef2ec] text-[#2a342a]';
}

function paymentBadgeClass(status) {
  if (status === 'Paid') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (status === 'Failed' || status === 'Refunded') return 'bg-rose-50 text-rose-700 border-rose-200';
  return 'bg-amber-50 text-amber-800 border-amber-200';
}

function cleanTenDigits(raw) {
  let d = String(raw || '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return d.slice(0, 10);
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('board'); // 'board' | 'list'
  const [searchQuery, setSearchQuery] = useState('');
  const [saving, setSaving] = useState(false);
  const [billingAction, setBillingAction] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState({ message: '', type: 'success' });

  // Bill preferences
  const [thermalWidth, setThermalWidth] = useState(80); // 80 | 58
  const [autoAdvanceOnBill, setAutoAdvanceOnBill] = useState(true);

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

  // Fulfillment / Tracking modal
  const [activeOrder, setActiveOrder] = useState(null);
  const [modalTab, setModalTab] = useState('details'); // 'details' | 'tracking'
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
    setTimeout(
      () => setToast((t) => (t.message === message ? { message: '', type: 'success' } : t)),
      2800
    );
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
        o.shippingAddress?.city?.toLowerCase().includes(q) ||
        o.shippingAddress?.postalCode?.toLowerCase().includes(q) ||
        o.tracking?.trackingId?.toLowerCase().includes(q)
    );
  }, [orders, searchQuery]);

  const totalRevenue = useMemo(
    () =>
      filteredOrders
        .filter((o) => o.status !== 'Cancelled')
        .reduce((sum, o) => sum + (Number(o.totalPrice) || 0), 0),
    [filteredOrders]
  );

  const ordersByStage = useMemo(() => {
    const map = {};
    STAGES.forEach((s) => {
      map[s.key] = [];
    });
    filteredOrders.forEach((order) => {
      const normalized =
        order.status === 'Packed'
          ? 'Shipped'
          : order.status === 'Processing'
            ? 'Confirmed'
            : order.status;
      const key = map[normalized] ? normalized : 'Confirmed';
      map[key].push(order);
    });
    return map;
  }, [filteredOrders]);

  const syncOrderInState = (updated) => {
    if (!updated) return;
    setOrders((list) => list.map((o) => (o._id === updated._id ? updated : o)));
    setActiveOrder((prev) => (prev && prev._id === updated._id ? updated : prev));
    setTrackForm((prev) => ({
      ...prev,
      status: updated.status || prev.status,
      paymentStatus: updated.paymentStatus || prev.paymentStatus,
      courier: updated.tracking?.courier ?? prev.courier,
      trackingId: updated.tracking?.trackingId ?? prev.trackingId,
    }));
  };

  // Optimistic drag & drop stage transition
  const moveOrderToStage = async (orderId, targetStage, meta = {}) => {
    const current = orders.find((o) => o._id === orderId);
    if (!current) return null;
    if (current.status === targetStage && !meta.forceUpdate) return current;

    const prevOrders = orders;
    setOrders((list) =>
      list.map((o) => (o._id === orderId ? { ...o, status: targetStage } : o))
    );

    try {
      const res = await adminFetch(`/orders/${orderId}/status`, {
        method: 'PATCH',
        body: {
          status: targetStage,
          ...(meta.courier !== undefined ? { courier: meta.courier } : {}),
          ...(meta.trackingId !== undefined ? { trackingId: meta.trackingId } : {}),
          ...(meta.title ? { title: meta.title } : {}),
          ...(meta.location ? { location: meta.location } : {}),
          ...(meta.note ? { note: meta.note } : {}),
        },
      });
      if (res.data) {
        syncOrderInState(res.data);
        return res.data;
      }
      return current;
    } catch (err) {
      setOrders(prevOrders);
      flash(err.message || 'Could not move order', 'error');
      return null;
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
    const current = orders.find((o) => o._id === orderId);
    const updated = await moveOrderToStage(orderId, stageKey);
    if (updated && current && current.status !== stageKey) {
      flash(`${current.orderNumber} → ${stageKey}`);
    }
  };

  const openTrackingModal = (order, initialTab = 'details') => {
    setError('');
    setShowMoreOptions(false);
    setModalTab(initialTab);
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

  // Print Thermal or A4 Bill — automatically moves Confirmed → Shipped on the board!
  const handlePrintBill = async (targetOrder, format = 'thermal') => {
    if (!targetOrder) return;
    setBillingAction(format);
    let orderToPrint = targetOrder;

    // Merge unsaved courier/AWB edits if printing from inside the open modal
    const isModalOrder = activeOrder && activeOrder._id === targetOrder._id;
    if (isModalOrder) {
      orderToPrint = {
        ...targetOrder,
        tracking: {
          ...(targetOrder.tracking || {}),
          courier: trackForm.courier || targetOrder.tracking?.courier || '',
          trackingId: trackForm.trackingId || targetOrder.tracking?.trackingId || '',
        },
      };
    }

    try {
      const shouldShip =
        autoAdvanceOnBill &&
        (targetOrder.status === 'Confirmed' ||
          targetOrder.status === 'Processing' ||
          targetOrder.status === 'Packed');

      if (shouldShip) {
        const updated = await moveOrderToStage(targetOrder._id, 'Shipped', {
          courier: orderToPrint.tracking?.courier,
          trackingId: orderToPrint.tracking?.trackingId,
          title:
            format === 'thermal'
              ? 'Thermal Bill Printed · Dispatched'
              : 'Invoice Printed · Dispatched',
          location: 'Icon Dispatch Desk',
          note:
            format === 'thermal'
              ? `${thermalWidth}mm thermal bill generated and ready for courier.`
              : 'A4 tax invoice generated and ready for courier.',
        });
        if (updated) {
          orderToPrint = updated;
          flash(`${updated.orderNumber} billed & moved to Shipped`);
        }
      } else {
        flash(
          format === 'thermal'
            ? `Printing ${thermalWidth}mm thermal bill`
            : 'Printing A4 invoice'
        );
      }

      if (format === 'thermal') {
        printThermalBill(orderToPrint, thermalWidth);
      } else {
        printA4Invoice(orderToPrint);
      }
    } finally {
      setBillingAction('');
    }
  };

  // Post / Dispatch Order — automatically moves order → Shipped on the board & prints shipping label!
  const handlePostAndDispatch = async (targetOrder) => {
    if (!targetOrder) return;
    setBillingAction('dispatch');
    setError('');
    const courierName = trackForm.courier || targetOrder.tracking?.courier || '';
    const awb = trackForm.trackingId || targetOrder.tracking?.trackingId || '';

    try {
      const updated = await moveOrderToStage(targetOrder._id, 'Shipped', {
        forceUpdate: true,
        courier: courierName,
        trackingId: awb,
        title: courierName ? `Dispatched via ${courierName}` : 'Order Dispatched',
        location: 'Icon Dispatch Hub',
        note: awb
          ? `Parcel posted with AWB / Tracking ID: ${awb}`
          : 'Parcel handed over for shipping.',
      });

      if (updated) {
        flash(`${updated.orderNumber} posted & moved to Shipped`);
        printThermalBill(updated, thermalWidth);
      }
    } catch (err) {
      setError(err.message || 'Could not dispatch order.');
    } finally {
      setBillingAction('');
    }
  };

  const handleCopyText = async (text, label = 'Copied') => {
    try {
      await navigator.clipboard.writeText(text);
      flash(label);
    } catch {
      flash('Could not copy', 'error');
    }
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
        syncOrderInState(res.data);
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

  const activeAddr = activeOrder?.shippingAddress || {};
  const activePhoneDigits = cleanTenDigits(activeAddr.phone);
  const fullAddressString = activeOrder
    ? [
        activeAddr.fullName,
        activeAddr.phone,
        activeAddr.address,
        activeAddr.landmark,
        `${activeAddr.city || ''}, ${activeAddr.state || ''} ${activeAddr.postalCode || ''}`.trim(),
      ]
        .filter(Boolean)
        .join('\n')
    : '';

  return (
    <AdminShell
      title="Orders & Tracking"
      subtitle={`${orders.length} orders · ${formatPrice(totalRevenue)} value · Drag cards or print bill to advance tracking live`}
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
          {filteredOrders.length > 0 && (
            <button
              type="button"
              onClick={() => {
                exportOrdersCsv(filteredOrders);
                flash(`Exported ${filteredOrders.length} orders CSV`);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#d6ddd4] bg-white hover:border-[#123123] text-xs font-medium text-[#123123] transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              CSV
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowPaySettings((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#d6ddd4] bg-white hover:border-[#123123] text-xs font-medium text-[#123123] transition-colors"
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
          className="fixed inset-x-4 bottom-5 sm:left-auto sm:right-5 sm:inset-x-auto z-[120] flex justify-center sm:justify-end pointer-events-none"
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

      {/* Search Bar + Thermal Size + Scroll Arrows */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-[#7c857b] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search order ID, name, phone, PIN, AWB..."
            className="w-full h-10 pl-10 pr-4 rounded-full border border-[#d6ddd4] bg-white text-xs focus:outline-none focus:border-[#123123]"
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="inline-flex items-center gap-1 rounded-full bg-white border border-[#d6ddd4] px-2 py-1 text-[11px] font-medium text-[#4e574d]">
            <Printer className="w-3.5 h-3.5 text-[#123123] ml-1" />
            <span className="mr-1">Thermal:</span>
            {[80, 58].map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setThermalWidth(w)}
                className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold transition-colors ${
                  thermalWidth === w
                    ? 'bg-[#123123] text-[#e7f991]'
                    : 'text-[#5b655a] hover:text-[#123123]'
                }`}
              >
                {w}mm
              </button>
            ))}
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
              Online payments use <strong className="text-[#5f259f]">PhonePe Payment Gateway</strong> (configure merchant keys in backend env for live redirects).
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
        viewMode === 'board' ? <BoardSkeleton /> : <TableSkeleton rows={4} />
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#e3e8e1] p-12 text-center text-sm text-[#6b736a]">
          {orders.length === 0 ? 'No customer orders yet.' : 'No orders match your search.'}
        </div>
      ) : viewMode === 'board' ? (
        /* 7-STAGE DRAG & DROP KANBAN BOARD */
        <div className="space-y-2">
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
            <div className="flex gap-3.5 min-w-max xl:min-w-0 xl:w-full items-stretch">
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
                    className={`w-[238px] xl:flex-1 xl:min-w-[210px] shrink-0 rounded-2xl p-2.5 flex flex-col gap-2.5 border transition-all max-h-[calc(100vh-235px)] min-h-[300px] ${
                      isDropActive
                        ? 'border-[#123123] bg-[#eaf1e8] ring-2 ring-[#123123]/20'
                        : `border-[#e2e8e0] ${stage.tint}`
                    }`}
                  >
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
                              onClick={() => openTrackingModal(order, 'details')}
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

                              {/* Customer Name + Phone + Payment Tag */}
                              <div className="mt-1.5 flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="text-[11.5px] font-semibold text-[#232b23] truncate">
                                    {order.shippingAddress?.fullName || 'Customer'}
                                  </p>
                                  <p className="text-[10px] text-[#747e73] font-mono truncate">
                                    {order.shippingAddress?.phone || ''}
                                  </p>
                                </div>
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

                              {/* Item Thumb & Variant */}
                              {firstItem && (
                                <div className="mt-2 pt-2 border-t border-[#f0f3ee] flex items-center gap-2">
                                  <img
                                    src={firstItem.image}
                                    alt={firstItem.name}
                                    draggable={false}
                                    className="w-8 h-8 rounded-lg bg-[#f4f6f3] p-0.5 object-contain shrink-0"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <p className="text-[10.5px] font-medium text-[#2c342c] truncate">
                                      {firstItem.name} ×{firstItem.quantity}
                                      {extraCount > 0 ? ` +${extraCount}` : ''}
                                    </p>
                                    <p className="text-[9.5px] text-[#7c857b] truncate">
                                      {firstItem.deviceModel || 'Standard'}
                                      {firstItem.colorName ? ` · ${firstItem.colorName}` : ''}
                                    </p>
                                  </div>
                                </div>
                              )}

                              {/* Footer: City + Quick Bill Print Button */}
                              <div className="mt-2 pt-2 border-t border-[#f3f5f1] flex items-center justify-between gap-2 text-[10px] text-[#7c857b]">
                                <span className="truncate">
                                  {order.shippingAddress?.city || 'India'} ·{' '}
                                  {order.tracking?.trackingId
                                    ? order.tracking.trackingId
                                    : new Date(order.createdAt).toLocaleDateString('en-IN', {
                                        day: 'numeric',
                                        month: 'short',
                                      })}
                                </span>

                                <button
                                  type="button"
                                  title={`Print ${thermalWidth}mm bill & mark Shipped`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handlePrintBill(order, 'thermal');
                                  }}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#eef3ec] hover:bg-[#123123] text-[#123123] hover:text-[#e7f991] text-[9.5px] font-semibold transition-colors shrink-0"
                                >
                                  <Printer className="w-2.5 h-2.5" />
                                  Bill
                                </button>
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
                    {formatDate(order.createdAt)} · <strong>{order.shippingAddress?.fullName}</strong> ·{' '}
                    <span className="font-mono">{order.shippingAddress?.phone || 'No phone'}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handlePrintBill(order, 'thermal')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#d6ddd4] hover:border-[#123123] text-[#123123] text-xs font-medium transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Bill
                  </button>
                  <button
                    type="button"
                    onClick={() => openTrackingModal(order, 'details')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#123123] hover:bg-[#1b4733] text-white text-xs font-medium transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Details &amp; Track
                  </button>
                  <span className="text-base font-semibold text-[#123123] tabular-nums ml-1">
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
                        {item.name} · {item.deviceModel} ×{item.quantity}
                      </span>
                    </div>
                  ))}
                </div>
                <span className="text-[#646d63]">
                  {order.shippingAddress?.city}, {order.shippingAddress?.state}{' '}
                  {order.shippingAddress?.postalCode} · {order.paymentMethod}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ORDER DETAILS, BILLING (THERMAL / A4 / DIGITAL) & TRACKING MODAL */}
      {activeOrder && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="absolute inset-0 bg-[#0b1a12]/65 backdrop-blur-[2px]"
            onClick={() => setActiveOrder(null)}
          />
          <div className="relative w-full max-w-[680px] max-h-[92vh] bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-modal-in">
            {/* Modal Header */}
            <div className="px-5 sm:px-6 pt-4 pb-3 border-b border-[#eef1ec] shrink-0">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-mono text-lg sm:text-xl font-bold text-[#111311]">
                      {activeOrder.orderNumber}
                    </h2>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${statusPillClass(
                        activeOrder.status
                      )}`}
                    >
                      {activeOrder.status}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold ${paymentBadgeClass(
                        activeOrder.paymentStatus
                      )}`}
                    >
                      {activeOrder.paymentStatus || 'Pending'}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[#6d766c] mt-0.5">
                    Placed {formatDate(activeOrder.createdAt)} · {activeOrder.paymentMethod}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveOrder(null)}
                  className="w-8 h-8 rounded-full bg-[#f4f6f3] hover:bg-[#e7ece5] flex items-center justify-center shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Clean Modal Tabs */}
              <div className="mt-3.5 flex gap-2">
                {[
                  { id: 'details', label: 'Details & Bill', icon: Receipt },
                  { id: 'tracking', label: 'Tracking & Updates', icon: Truck },
                ].map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setModalTab(id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                      modalTab === id
                        ? 'bg-[#123123] text-white'
                        : 'bg-[#f4f6f3] text-[#4e574d] hover:text-[#123123]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* TAB 1: FULL CUSTOMER DETAILS, ORDERED ITEMS & BILL / DISPATCH */}
            {modalTab === 'details' ? (
              <>
                <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-5">
                  {/* Customer & Delivery Address Card */}
                  <div className="rounded-2xl border border-[#e0e6dd] bg-[#f8faf7] p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.16em] text-[#6d7a6c] font-semibold">
                          Customer &amp; Shipping Details
                        </p>
                        <p className="text-[15px] font-bold text-[#111311] mt-1">
                          {activeAddr.fullName || 'Customer'}{' '}
                          <span className="ml-1.5 px-2 py-0.5 rounded-full bg-white border border-[#dce3da] text-[10px] font-semibold uppercase tracking-wider text-[#525b51]">
                            {activeAddr.addressType || 'Home'}
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {activePhoneDigits && (
                          <>
                            <a
                              href={`tel:+91${activePhoneDigits}`}
                              title="Call customer"
                              className="inline-flex items-center gap-1 px-2.5 h-8 rounded-full bg-white border border-[#d6ddd4] hover:border-[#123123] text-[11px] font-medium text-[#123123]"
                            >
                              <Phone className="w-3 h-3" />
                              Call
                            </a>
                            <a
                              href={buildWhatsAppBillUrl(activeOrder)}
                              target="_blank"
                              rel="noreferrer"
                              title="Send digital bill on WhatsApp"
                              className="inline-flex items-center gap-1 px-2.5 h-8 rounded-full bg-[#25d366]/15 border border-[#25d366]/35 hover:bg-[#25d366]/25 text-[11px] font-semibold text-[#126b33]"
                            >
                              <MessageCircle className="w-3 h-3" />
                              WhatsApp
                            </a>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      <div className="flex items-center justify-between gap-2 bg-white rounded-xl border border-[#e5eae3] px-3 py-2">
                        <span className="font-mono font-semibold text-[#123123]">
                          {activeAddr.phone || '-'}
                        </span>
                        {activeAddr.phone && (
                          <button
                            type="button"
                            onClick={() => handleCopyText(activeAddr.phone, 'Phone copied')}
                            className="text-[10.5px] font-medium text-[#5e685d] hover:text-[#123123] inline-flex items-center gap-1"
                          >
                            <Copy className="w-3 h-3" /> Copy
                          </button>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-2 bg-white rounded-xl border border-[#e5eae3] px-3 py-2 min-w-0">
                        <span className="text-[#4a5449] truncate">
                          {activeAddr.email || 'No email provided'}
                        </span>
                      </div>
                    </div>

                    <div className="bg-white rounded-xl border border-[#e5eae3] p-3 flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2 text-xs text-[#2f372f] leading-relaxed">
                        <MapPin className="w-3.5 h-3.5 text-[#123123] shrink-0 mt-0.5" />
                        <span>
                          {activeAddr.address || '-'}
                          {activeAddr.landmark ? `, ${activeAddr.landmark}` : ''}
                          <br />
                          {activeAddr.city || ''}, {activeAddr.state || ''} —{' '}
                          <strong className="font-mono text-[#123123]">
                            {activeAddr.postalCode || '-'}
                          </strong>
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyText(fullAddressString, 'Full address copied')}
                        className="shrink-0 px-2.5 py-1 rounded-lg bg-[#f4f6f3] hover:bg-[#e5ebe3] text-[10.5px] font-medium text-[#123123] inline-flex items-center gap-1"
                      >
                        <Copy className="w-3 h-3" />
                        Copy
                      </button>
                    </div>
                  </div>

                  {/* Ordered Items & Price Summary */}
                  <div className="rounded-2xl border border-[#e0e6dd] bg-white p-4 space-y-3">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#6d7a6c] font-semibold">
                      Ordered Items ({activeOrder.items?.reduce((s, i) => s + i.quantity, 0) || 0})
                    </p>

                    <ul className="divide-y divide-[#f0f3ee]">
                      {(activeOrder.items || []).map((item, idx) => (
                        <li
                          key={`${item.product}-${idx}`}
                          className="py-2.5 first:pt-0 flex items-center gap-3"
                        >
                          <div className="w-12 h-12 rounded-xl bg-[#f4f6f3] border border-[#e6ebe4] p-1 flex items-center justify-center shrink-0">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-contain"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-[#111311] truncate">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-[#646e63] truncate">
                              {item.deviceModel || 'Standard'}
                              {item.colorName ? ` · ${item.colorName}` : ''}
                            </p>
                            <p className="text-[10.5px] text-[#7c857b] tabular-nums">
                              {formatPrice(item.price)} × {item.quantity}
                            </p>
                          </div>
                          <span className="text-xs font-bold text-[#111311] tabular-nums shrink-0">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="pt-3 border-t border-[#e8ece6] space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-[#646e63]">Subtotal</span>
                        <span className="tabular-nums">{formatPrice(activeOrder.subtotal)}</span>
                      </div>
                      {activeOrder.discountAmount > 0 && (
                        <div className="flex justify-between text-[#123123] font-medium">
                          <span>Discount ({activeOrder.discountCode})</span>
                          <span className="tabular-nums">
                            −{formatPrice(activeOrder.discountAmount)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-[#646e63]">Shipping</span>
                        <span className="tabular-nums">
                          {activeOrder.shippingPrice === 0
                            ? 'Free'
                            : formatPrice(activeOrder.shippingPrice)}
                        </span>
                      </div>
                      {activeOrder.codFee > 0 && (
                        <div className="flex justify-between text-amber-800">
                          <span>COD Handling Fee</span>
                          <span className="tabular-nums">
                            +{formatPrice(activeOrder.codFee)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between text-sm font-bold text-[#123123] pt-2 border-t border-[#e2e7df]">
                        <span>
                          Total{' '}
                          {activeOrder.paymentStatus === 'Paid' ? 'Paid' : 'Payable'}
                        </span>
                        <span className="tabular-nums">
                          {formatPrice(activeOrder.totalPrice)}
                        </span>
                      </div>
                      {activeOrder.paymentReference && (
                        <p className="text-[10.5px] font-mono text-[#6d766c] pt-1">
                          Payment Ref: {activeOrder.paymentReference}
                        </p>
                      )}
                    </div>

                    {/* Customer Cancellation / Return Request Moderation */}
                    {(activeOrder.cancelRequest?.status === 'requested' ||
                      activeOrder.returnRequest?.status === 'requested') && (
                      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 space-y-2.5 text-xs">
                        {activeOrder.cancelRequest?.status === 'requested' && (
                          <div className="space-y-2">
                            <p className="font-semibold text-amber-950">
                              Cancellation Request Pending
                            </p>
                            <p className="text-amber-900">
                              {activeOrder.cancelRequest.reason}
                              {activeOrder.cancelRequest.note ? ` — ${activeOrder.cancelRequest.note}` : ''}
                            </p>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={async () => {
                                  const res = await adminFetch(`/orders/${activeOrder._id}/cancel-request`, {
                                    method: 'PATCH',
                                    body: { decision: 'approve' },
                                  });
                                  setActiveOrder(res.data);
                                  setOrders((prev) => prev.map((o) => (o._id === res.data._id ? res.data : o)));
                                  notify('Cancellation approved & stock restored');
                                }}
                                className="px-3 py-1.5 rounded-full bg-[#123123] text-white font-medium"
                              >
                                Approve &amp; Restore Stock
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  const res = await adminFetch(`/orders/${activeOrder._id}/cancel-request`, {
                                    method: 'PATCH',
                                    body: { decision: 'reject' },
                                  });
                                  setActiveOrder(res.data);
                                  setOrders((prev) => prev.map((o) => (o._id === res.data._id ? res.data : o)));
                                  notify('Cancellation request declined');
                                }}
                                className="px-3 py-1.5 rounded-full border border-amber-300 bg-white text-amber-900 font-medium"
                              >
                                Decline
                              </button>
                            </div>
                          </div>
                        )}

                        {activeOrder.returnRequest?.status === 'requested' && (
                          <div className="space-y-2">
                            <p className="font-semibold text-amber-950 capitalize">
                              {activeOrder.returnRequest.type || 'return'} Request Pending
                            </p>
                            <p className="text-amber-900">
                              {activeOrder.returnRequest.reason}
                              {activeOrder.returnRequest.note ? ` — ${activeOrder.returnRequest.note}` : ''}
                            </p>
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={async () => {
                                  const res = await adminFetch(`/orders/${activeOrder._id}/return-request`, {
                                    method: 'PATCH',
                                    body: { decision: 'approve', restoreStock: true },
                                  });
                                  setActiveOrder(res.data);
                                  setOrders((prev) => prev.map((o) => (o._id === res.data._id ? res.data : o)));
                                  notify('Request approved & stock restored');
                                }}
                                className="px-3 py-1.5 rounded-full bg-[#123123] text-white font-medium"
                              >
                                Approve &amp; Restock
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  const res = await adminFetch(`/orders/${activeOrder._id}/return-request`, {
                                    method: 'PATCH',
                                    body: { decision: 'approve', restoreStock: false },
                                  });
                                  setActiveOrder(res.data);
                                  setOrders((prev) => prev.map((o) => (o._id === res.data._id ? res.data : o)));
                                  notify('Request approved');
                                }}
                                className="px-3 py-1.5 rounded-full border border-[#123123] bg-white text-[#123123] font-medium"
                              >
                                Approve (No Restock)
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  const res = await adminFetch(`/orders/${activeOrder._id}/return-request`, {
                                    method: 'PATCH',
                                    body: { decision: 'reject' },
                                  });
                                  setActiveOrder(res.data);
                                  setOrders((prev) => prev.map((o) => (o._id === res.data._id ? res.data : o)));
                                  notify('Request declined');
                                }}
                                className="px-3 py-1.5 rounded-full border border-amber-300 bg-white text-amber-900 font-medium"
                              >
                                Decline
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Bill & Post Dispatch Hub */}
                  <div className="rounded-2xl border border-[#123123]/20 bg-[#f2f6f0] p-4 space-y-3.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.16em] text-[#123123] font-bold">
                          Bill &amp; Post Dispatch
                        </p>
                        <p className="text-[11px] text-[#4e5a4d] mt-0.5">
                          Print a thermal label, A4 invoice, or send a digital bill.
                        </p>
                      </div>

                      <div className="inline-flex rounded-full bg-white border border-[#cdd8c9] p-0.5">
                        {[80, 58].map((w) => (
                          <button
                            key={w}
                            type="button"
                            onClick={() => setThermalWidth(w)}
                            className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold ${
                              thermalWidth === w
                                ? 'bg-[#123123] text-[#e7f991]'
                                : 'text-[#545e53]'
                            }`}
                          >
                            {w}mm
                          </button>
                        ))}
                      </div>
                    </div>

                    <label className="flex items-center gap-2 text-[11.5px] font-medium text-[#223023] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={autoAdvanceOnBill}
                        onChange={(e) => setAutoAdvanceOnBill(e.target.checked)}
                        className="accent-[#123123] rounded"
                      />
                      Auto-advance tracking stage on the board (Bill / Post → Shipped)
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <button
                        type="button"
                        disabled={Boolean(billingAction)}
                        onClick={() => handlePrintBill(activeOrder, 'thermal')}
                        className="h-10 px-3 rounded-xl bg-white border border-[#123123]/25 hover:border-[#123123] text-[#123123] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        {billingAction === 'thermal'
                          ? 'Preparing...'
                          : `Thermal ${thermalWidth}mm`}
                      </button>

                      <button
                        type="button"
                        disabled={Boolean(billingAction)}
                        onClick={() => handlePrintBill(activeOrder, 'a4')}
                        className="h-10 px-3 rounded-xl bg-white border border-[#123123]/25 hover:border-[#123123] text-[#123123] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        {billingAction === 'a4' ? 'Preparing...' : 'A4 Invoice'}
                      </button>

                      <button
                        type="button"
                        disabled={Boolean(billingAction)}
                        onClick={() => handlePostAndDispatch(activeOrder)}
                        className="h-10 px-3 rounded-xl bg-[#123123] hover:bg-[#1b4733] text-[#e7f991] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors disabled:opacity-60"
                      >
                        <Send className="w-3.5 h-3.5" />
                        {billingAction === 'dispatch' ? 'Posting...' : 'Post & Ship'}
                      </button>
                    </div>

                    {/* Digital Bill Options */}
                    <div className="pt-2 border-t border-[#d8e2d5] flex flex-wrap items-center gap-2">
                      <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[#546053] mr-1">
                        Digital Bill:
                      </span>
                      <a
                        href={buildWhatsAppBillUrl(activeOrder)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-3 h-8 rounded-full bg-[#25d366]/15 hover:bg-[#25d366]/25 border border-[#25d366]/35 text-[#126b33] text-[11px] font-semibold"
                      >
                        <MessageCircle className="w-3 h-3" />
                        Send WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          downloadDigitalBill(activeOrder);
                          flash('Digital bill downloaded');
                        }}
                        className="inline-flex items-center gap-1 px-3 h-8 rounded-full bg-white border border-[#cdd8c9] hover:border-[#123123] text-[#123123] text-[11px] font-medium"
                      >
                        <Download className="w-3 h-3" />
                        Download
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(buildDigitalBillText(activeOrder), 'Digital bill copied')
                        }
                        className="inline-flex items-center gap-1 px-3 h-8 rounded-full bg-white border border-[#cdd8c9] hover:border-[#123123] text-[#123123] text-[11px] font-medium"
                      >
                        <Copy className="w-3 h-3" />
                        Copy Text
                      </button>
                    </div>
                  </div>
                </div>

                {/* Pinned Footer */}
                <div className="px-5 sm:px-6 py-3.5 border-t border-[#eef1ec] bg-[#fafbf9] flex items-center justify-between gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setModalTab('tracking')}
                    className="text-xs font-semibold text-[#123123] hover:underline inline-flex items-center gap-1"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    Update Courier &amp; Stage →
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveOrder(null)}
                    className="px-5 py-2 rounded-full border border-[#d6ddd4] bg-white text-xs font-medium"
                  >
                    Close
                  </button>
                </div>
              </>
            ) : (
              /* TAB 2: TRACKING & UPDATES */
              <form onSubmit={handleSaveTracking} className="flex-1 min-h-0 flex flex-col">
                <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-5">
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
                        variant="field"
                        ariaLabel="Select payment status"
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
                        className="w-full h-10 px-3 rounded-xl border border-[#d6ddd4] text-xs focus:outline-none focus:border-[#123123]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-medium text-[#3b433b] mb-1">
                        Courier
                      </label>
                      <CustomSelect
                        value={trackForm.courier}
                        onChange={(val) => setTrackForm((f) => ({ ...f, courier: val }))}
                        options={COURIERS}
                        placeholder="Select courier..."
                        variant="field"
                        searchable
                        allowClear
                        ariaLabel="Select courier"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#3b433b] mb-1">
                        Tracking / AWB ID
                      </label>
                      <input
                        value={trackForm.trackingId}
                        onChange={(e) =>
                          setTrackForm((f) => ({ ...f, trackingId: e.target.value }))
                        }
                        placeholder="Optional AWB number"
                        className="w-full h-10 px-3 rounded-xl border border-[#d6ddd4] text-xs font-mono focus:outline-none focus:border-[#123123]"
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#eef1ec]">
                    <button
                      type="button"
                      onClick={() => setShowMoreOptions((v) => !v)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4c564b] hover:text-[#123123]"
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
                      <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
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

                {/* Pinned Footer */}
                <div className="px-5 sm:px-6 py-3.5 border-t border-[#eef1ec] bg-[#fafbf9] space-y-2.5 shrink-0">
                  {error && (
                    <p
                      role="alert"
                      className="px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium"
                    >
                      {error}
                    </p>
                  )}
                  <div className="flex items-center justify-between gap-2.5">
                    <button
                      type="button"
                      onClick={() => handlePostAndDispatch(activeOrder)}
                      disabled={Boolean(billingAction) || saving}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#eef3ec] hover:bg-[#e1ebe0] text-[#123123] text-xs font-semibold disabled:opacity-60"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Post &amp; Ship
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveOrder(null)}
                        className="px-4 py-2 rounded-full border border-[#d6ddd4] bg-white text-xs font-medium"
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
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </AdminShell>
  );
}
