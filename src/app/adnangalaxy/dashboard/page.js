'use client';

import Link from 'next/link';
import { useEffect, useState, useCallback } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  Calculator,
  Calendar,
  IndianRupee,
  Package,
  RefreshCw,
  ShoppingBag,
  Smartphone,
  TrendingUp,
} from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import { DashboardSkeleton } from '@/components/admin/AdminSkeleton';
import CustomSelect from '@/components/ui/CustomSelect';
import { adminFetch } from '@/lib/adminApi';
import { formatDate, formatPrice } from '@/lib/format';

const MARGIN_PRESETS = [30, 40, 45, 50, 60];

const STAGE_STYLES = {
  Confirmed: 'bg-slate-100 text-slate-700',
  Shipped: 'bg-indigo-50 text-indigo-700',
  'Out for Delivery': 'bg-emerald-50 text-emerald-700',
  Delivered: 'bg-[#123123] text-[#e7f991]',
  Cancelled: 'bg-rose-50 text-rose-700',
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [marginPct, setMarginPct] = useState(45);
  const [updatingId, setUpdatingId] = useState('');

  // Quick standalone profit calculator state (for planning any item price)
  const [calcSell, setCalcSell] = useState(1899);
  const [calcCost, setCalcCost] = useState(950);
  const [calcQty, setCalcQty] = useState(10);

  const loadStats = useCallback(
    async (nextMargin = marginPct, silent = false) => {
      if (silent) setRefreshing(true);
      else setLoading(true);
      try {
        const res = await adminFetch(`/dashboard?margin=${nextMargin}`);
        setStats(res.data);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [marginPct]
  );

  useEffect(() => {
    try {
      const saved = Number(window.localStorage.getItem('icon_default_margin'));
      if (Number.isFinite(saved) && saved >= 5 && saved <= 90) {
        setMarginPct(saved);
        loadStats(saved, false);
        return;
      }
    } catch {
      // Ignore storage errors
    }
    loadStats(45, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleMarginChange = (nextVal) => {
    const clamped = Math.max(0, Math.min(95, Number(nextVal) || 0));
    setMarginPct(clamped);
    try {
      window.localStorage.setItem('icon_default_margin', String(clamped));
    } catch {
      // Ignore storage errors
    }
    loadStats(clamped, true);
  };

  const handleStatusChange = async (orderId, status) => {
    setUpdatingId(orderId);
    try {
      await adminFetch(`/orders/${orderId}/status`, {
        method: 'PATCH',
        body: { status },
      });
      await loadStats(marginPct, true);
    } finally {
      setUpdatingId('');
    }
  };

  const maxDailySales = Math.max(
    1,
    ...(stats?.dailySales || []).map((d) => d.sales || 0)
  );

  const calcUnitProfit = Math.round((Number(calcSell) || 0) - (Number(calcCost) || 0));
  const calcTotalProfit = Math.round(calcUnitProfit * Math.max(0, Number(calcQty) || 0));
  const calcMargin =
    Number(calcSell) > 0 ? ((calcUnitProfit / Number(calcSell)) * 100).toFixed(1) : '0.0';

  const statusCountsMap = Object.fromEntries(
    (stats?.statusCounts || []).map((s) => [s._id, s.count])
  );

  return (
    <AdminShell
      title="Dashboard"
      subtitle="Simple sales, profit & business overview — updated live"
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => loadStats(marginPct, true)}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#d6ddd4] bg-white hover:border-[#123123] text-xs font-medium text-[#123123] disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <Link
            href="/adnangalaxy/orders"
            className="px-4 py-2 rounded-lg bg-[#123123] hover:bg-[#1b4733] text-white text-xs font-medium transition-colors"
          >
            Manage Orders
          </Link>
        </div>
      }
    >
      {loading ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-5">
          {/* TOP 4 EXECUTIVE KPI CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total Sales */}
            <div className="bg-white rounded-2xl border border-[#e3e8e1] p-5 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#6d766c] font-semibold">
                  Total Sales
                </p>
                <p className="font-serif text-[34px] leading-tight text-[#111311] mt-1 tabular-nums">
                  {formatPrice(stats?.totalRevenue || 0)}
                </p>
                <p className="text-[11px] text-[#687267] mt-1">
                  {stats?.activeOrderCount ?? 0} active orders · Avg{' '}
                  {formatPrice(stats?.avgOrderValue || 0)}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-[#123123] text-[#e7f991] flex items-center justify-center shrink-0">
                <IndianRupee className="w-4.5 h-4.5" />
              </div>
            </div>

            {/* Net Profit */}
            <div className="bg-[#123123] text-white rounded-2xl p-5 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#e7f991] font-semibold">
                  {stats?.hasMixedProfitEstimate ? 'Est. Net Profit' : 'Actual Net Profit'}
                </p>
                <p className="font-serif text-[34px] leading-tight text-white mt-1 tabular-nums">
                  {formatPrice(stats?.netProfit || 0)}
                </p>
                <p className="text-[11px] text-white/75 mt-1">
                  {stats?.profitMarginPct ?? 0}% margin · Cost{' '}
                  {formatPrice(stats?.totalCost || 0)}
                </p>
                {(stats?.productsMissingCostCount || 0) > 0 && (
                  <Link
                    href="/adnangalaxy/products"
                    className="inline-block mt-1.5 text-[10.5px] text-[#e7f991] underline underline-offset-2"
                  >
                    Add cost on {stats.productsMissingCostCount} product(s) for exact profit
                  </Link>
                )}
              </div>
              <div className="w-10 h-10 rounded-xl bg-[#e7f991] text-[#123123] flex items-center justify-center shrink-0">
                <TrendingUp className="w-4.5 h-4.5" />
              </div>
            </div>

            {/* Today & This Month */}
            <div className="bg-white rounded-2xl border border-[#e3e8e1] p-5 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#6d766c] font-semibold">
                  Today / Month
                </p>
                <p className="font-serif text-[34px] leading-tight text-[#111311] mt-1 tabular-nums">
                  {formatPrice(stats?.todaySales || 0)}
                </p>
                <p className="text-[11px] text-[#687267] mt-1">
                  Today: {stats?.todayOrders ?? 0} · Month:{' '}
                  {formatPrice(stats?.monthSales || 0)}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-[#eef2ec] text-[#123123] flex items-center justify-center shrink-0">
                <Calendar className="w-4.5 h-4.5" />
              </div>
            </div>

            {/* Cashflow: Paid vs Pending COD */}
            <div className="bg-white rounded-2xl border border-[#e3e8e1] p-5 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#6d766c] font-semibold">
                  Collected / COD Pending
                </p>
                <p className="font-serif text-[34px] leading-tight text-[#111311] mt-1 tabular-nums">
                  {formatPrice(stats?.paidRevenue || 0)}
                </p>
                <p className="text-[11px] text-amber-800 font-medium mt-1">
                  Pending: {formatPrice(stats?.pendingRevenue || 0)}
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-[#eef2ec] text-[#123123] flex items-center justify-center shrink-0">
                <Banknote className="w-4.5 h-4.5" />
              </div>
            </div>
          </div>

          {/* PROFIT MARGIN & COST ESTIMATE BAR */}
          <div className="bg-white rounded-2xl border border-[#e3e8e1] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#123123] flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5" />
                Profit Margin Estimate
              </p>
              <p className="text-[11.5px] text-[#687267] mt-0.5">
                {stats?.usingRealCostCount > 0 && stats?.usingEstimateCount === 0
                  ? `Calculated using exact product Cost Price for all ${stats.usingRealCostCount} sold units.`
                  : stats?.usingRealCostCount > 0
                    ? `Uses real Cost Price for ${stats.usingRealCostCount} units + ${marginPct}% margin for ${stats.usingEstimateCount} units.`
                    : `No Cost Price set yet — estimating profit at ${marginPct}% margin. Add Cost Price ₹ inside Products for exact profit.`}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {MARGIN_PRESETS.map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => handleMarginChange(pct)}
                  className={`px-3 h-8 rounded-full text-xs font-semibold border transition-colors ${
                    marginPct === pct
                      ? 'bg-[#123123] text-[#e7f991] border-[#123123]'
                      : 'bg-[#f7f9f6] text-[#354035] border-[#dce3da] hover:border-[#123123]'
                  }`}
                >
                  {pct}%
                </button>
              ))}
              <div className="inline-flex items-center gap-1.5 pl-2">
                <input
                  type="number"
                  min={0}
                  max={95}
                  value={marginPct}
                  onChange={(e) => handleMarginChange(e.target.value)}
                  className="w-16 h-8 px-2 rounded-lg border border-[#d6ddd4] text-xs font-semibold text-center tabular-nums focus:outline-none focus:border-[#123123]"
                />
                <span className="text-xs text-[#6d766c] font-medium">%</span>
              </div>
            </div>
          </div>

          {/* 7-DAY SALES CHART + BUSINESS SUMMARY */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Simple 7-Day Sales & Profit Chart */}
            <div className="lg:col-span-8 bg-white rounded-2xl border border-[#e3e8e1] p-5 flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <div>
                  <h2 className="font-serif text-[24px] leading-none text-[#111311]">
                    Last 7 days sales
                  </h2>
                  <p className="text-[11.5px] text-[#6d766c] mt-1">
                    {formatPrice(stats?.weekSales || 0)} across {stats?.weekOrders ?? 0}{' '}
                    {stats?.weekOrders === 1 ? 'order' : 'orders'}
                  </p>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-[#5c665b]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#123123]" />
                    Sales
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#e7f991] border border-[#b9cd65]" />
                    Profit
                  </span>
                </div>
              </div>

              <div className="flex-1 grid grid-cols-7 gap-2 sm:gap-3 items-end min-h-[190px] pt-6 border-b border-[#edf1eb] pb-2">
                {(stats?.dailySales || []).map((day) => {
                  const salesPct = day.sales > 0 ? Math.max(8, (day.sales / maxDailySales) * 100) : 2;
                  const profitPct = day.profit > 0 ? Math.max(6, (day.profit / maxDailySales) * 100) : 0;
                  return (
                    <div
                      key={day.date}
                      title={`${day.label} ${day.dayNum}: Sales ${formatPrice(day.sales)} · Profit ${formatPrice(day.profit)} (${day.orders} orders)`}
                      className="h-full flex flex-col items-center justify-end gap-1.5 group"
                    >
                      <span className="text-[9.5px] sm:text-[10px] font-semibold text-[#123123] tabular-nums opacity-80 group-hover:opacity-100">
                        {day.sales > 0 ? `₹${day.sales}` : ''}
                      </span>
                      <div className="w-full max-w-[44px] h-[130px] flex items-end justify-center gap-1">
                        <div
                          className="flex-1 rounded-t-md bg-[#123123] transition-all duration-500"
                          style={{ height: `${salesPct}%` }}
                        />
                        {profitPct > 0 && (
                          <div
                            className="flex-1 rounded-t-md bg-[#e7f991] border border-[#bdd06d] border-b-0 transition-all duration-500"
                            style={{ height: `${profitPct}%` }}
                          />
                        )}
                      </div>
                      <span className="text-[10.5px] text-[#6d766c] font-medium">
                        {day.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Order Stage Pills */}
              <div className="mt-4 flex flex-wrap gap-2">
                {['Confirmed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'].map(
                  (stage) => (
                    <Link
                      key={stage}
                      href="/adnangalaxy/orders"
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold ${STAGE_STYLES[stage]}`}
                    >
                      <span>{stage}</span>
                      <span className="opacity-80 tabular-nums">
                        {statusCountsMap[stage] || 0}
                      </span>
                    </Link>
                  )
                )}
              </div>
            </div>

            {/* Right: Business Breakdown + Quick Profit Calculator */}
            <div className="lg:col-span-4 space-y-5">
              {/* Payment & Store Breakdown */}
              <div className="bg-white rounded-2xl border border-[#e3e8e1] p-5 space-y-3">
                <h2 className="font-serif text-[22px] leading-none text-[#111311]">
                  Sales breakdown
                </h2>
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between py-2 border-b border-[#f0f3ee]">
                    <span className="inline-flex items-center gap-2 text-[#4c564b]">
                      <Smartphone className="w-3.5 h-3.5 text-[#5f259f]" />
                      Online ({stats?.paymentSplit?.onlineCount || 0})
                    </span>
                    <span className="font-semibold text-[#111311] tabular-nums">
                      {formatPrice(stats?.paymentSplit?.onlineValue || 0)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-[#f0f3ee]">
                    <span className="inline-flex items-center gap-2 text-[#4c564b]">
                      <Banknote className="w-3.5 h-3.5 text-amber-700" />
                      COD ({stats?.paymentSplit?.codCount || 0})
                    </span>
                    <span className="font-semibold text-[#111311] tabular-nums">
                      {formatPrice(stats?.paymentSplit?.codValue || 0)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-[#f0f3ee]">
                    <span className="text-[#4c564b]">Units sold</span>
                    <span className="font-semibold text-[#111311] tabular-nums">
                      {stats?.totalItemsSold || 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-[#f0f3ee]">
                    <span className="text-[#4c564b]">Discounts given</span>
                    <span className="font-semibold text-[#111311] tabular-nums">
                      {formatPrice(stats?.totalDiscounts || 0)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-[#f0f3ee]">
                    <span className="text-[#4c564b]">COD fees earned</span>
                    <span className="font-semibold text-[#123123] tabular-nums">
                      +{formatPrice(stats?.totalCodFees || 0)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[#4c564b] font-medium">Stock value</span>
                    <span className="font-bold text-[#123123] tabular-nums">
                      {formatPrice(stats?.inventoryValue || 0)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Simple Profit Calculator */}
              <div className="bg-[#f2f6f0] rounded-2xl border border-[#d6e0d3] p-5 space-y-3">
                <div className="flex items-center gap-2 text-[#123123]">
                  <Calculator className="w-4 h-4" />
                  <h2 className="font-serif text-[21px] leading-none">
                    Quick profit calculator
                  </h2>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-medium text-[#546053] mb-1">
                      Sell ₹
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={calcSell}
                      onChange={(e) => setCalcSell(e.target.value)}
                      className="w-full h-9 px-2 rounded-lg border border-[#ccd6c9] bg-white text-xs font-semibold tabular-nums focus:outline-none focus:border-[#123123]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-medium text-[#546053] mb-1">
                      Cost ₹
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={calcCost}
                      onChange={(e) => setCalcCost(e.target.value)}
                      className="w-full h-9 px-2 rounded-lg border border-[#ccd6c9] bg-white text-xs font-semibold tabular-nums focus:outline-none focus:border-[#123123]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-medium text-[#546053] mb-1">
                      Qty
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={calcQty}
                      onChange={(e) => setCalcQty(e.target.value)}
                      className="w-full h-9 px-2 rounded-lg border border-[#ccd6c9] bg-white text-xs font-semibold tabular-nums focus:outline-none focus:border-[#123123]"
                    />
                  </div>
                </div>
                <div className="rounded-xl bg-[#123123] text-white px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="text-[10px] text-white/65">
                      {formatPrice(calcUnitProfit)} / unit ({calcMargin}%)
                    </p>
                    <p className="font-bold text-[#e7f991] text-base tabular-nums leading-tight">
                      {formatPrice(calcTotalProfit)} profit
                    </p>
                  </div>
                  <Package className="w-4 h-4 text-[#e7f991]/80 shrink-0" />
                </div>
              </div>
            </div>
          </div>

          {/* RECENT ORDERS + TOP SELLERS + LOW STOCK */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 bg-white rounded-2xl border border-[#e3e8e1] overflow-hidden">
              <div className="px-5 py-4 border-b border-[#e3e8e1] flex items-center justify-between">
                <h2 className="font-serif text-[24px] leading-none text-[#111311]">
                  Recent orders
                </h2>
                <Link
                  href="/adnangalaxy/orders"
                  className="text-xs font-medium text-[#123123] hover:underline inline-flex items-center gap-1"
                >
                  View all <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              {!stats?.recentOrders?.length ? (
                <p className="p-8 text-sm text-center text-[#6b736a]">
                  No orders yet. Orders placed on the storefront will appear here in real time.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#f7f9f6] text-[#6a7369] uppercase tracking-wider text-[10.5px]">
                      <tr>
                        <th className="px-5 py-3">Order</th>
                        <th className="px-5 py-3">Customer</th>
                        <th className="px-5 py-3">Date</th>
                        <th className="px-5 py-3">Total</th>
                        <th className="px-5 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#eef1ec]">
                      {stats.recentOrders.map((order) => (
                        <tr key={order._id} className="hover:bg-[#fafbf9]">
                          <td className="px-5 py-3.5 font-mono font-semibold text-[#111311]">
                            {order.orderNumber}
                          </td>
                          <td className="px-5 py-3.5 text-[#4e564d]">
                            {order.shippingAddress?.fullName}
                          </td>
                          <td className="px-5 py-3.5 text-[#6d756c]">
                            {formatDate(order.createdAt)}
                          </td>
                          <td className="px-5 py-3.5 font-semibold text-[#123123] tabular-nums">
                            {formatPrice(order.totalPrice)}
                          </td>
                          <td className="px-5 py-3.5">
                            <CustomSelect
                              variant="compact"
                              align="right"
                              value={order.status}
                              onChange={(val) => handleStatusChange(order._id, val)}
                              options={[
                                'Confirmed',
                                'Shipped',
                                'Out for Delivery',
                                'Delivered',
                                'Cancelled',
                              ]}
                              ariaLabel="Update order status"
                              className={updatingId === order._id ? 'opacity-60' : ''}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="lg:col-span-4 space-y-5">
              {/* Top Selling Products */}
              {stats?.topProducts?.length > 0 && (
                <div className="bg-white rounded-2xl border border-[#e3e8e1] overflow-hidden">
                  <div className="px-5 py-4 border-b border-[#e3e8e1] flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-[#123123]" />
                    <h2 className="font-serif text-[22px] leading-none text-[#111311]">
                      Top sellers
                    </h2>
                  </div>
                  <ul className="divide-y divide-[#eef1ec]">
                    {stats.topProducts.map((p) => (
                      <li key={p.slug || p.name} className="px-5 py-3 flex items-center gap-3">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-10 h-10 object-contain rounded-lg bg-[#f4f4f4] p-1 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-[#111311] truncate">{p.name}</p>
                          <p className="text-[11px] text-[#6d756c]">{p.qty} sold</p>
                        </div>
                        <span className="text-xs font-semibold text-[#123123] tabular-nums shrink-0">
                          {formatPrice(p.revenue)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Low Stock Watch */}
              <div className="bg-white rounded-2xl border border-[#e3e8e1] overflow-hidden">
                <div className="px-5 py-4 border-b border-[#e3e8e1] flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#b94a3e]" />
                  <h2 className="font-serif text-[22px] leading-none text-[#111311]">
                    Low stock watch
                  </h2>
                </div>
                {!stats?.lowStockProducts?.length ? (
                  <p className="p-6 text-xs text-[#6d756c]">
                    All products have healthy inventory levels.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#eef1ec]">
                    {stats.lowStockProducts.map((p) => (
                      <li key={p._id} className="px-5 py-3 flex items-center gap-3">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-10 h-10 object-contain rounded-lg bg-[#f4f4f4] p-1 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-[#111311] truncate">{p.name}</p>
                          <p className="text-[11px] text-[#6d756c]">{p.sku}</p>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#b94a3e]/10 text-[#b94a3e] text-[11px] font-semibold shrink-0">
                          {p.countInStock} left
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
