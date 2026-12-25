'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Search,
  MessageCircle,
  Phone,
  Copy,
  Check,
  Download,
  RefreshCw,
  Users,
  ShoppingBag,
  Sparkles,
  Repeat,
  Heart,
} from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import { TableSkeleton } from '@/components/admin/AdminSkeleton';
import CustomSelect from '@/components/ui/CustomSelect';
import { adminFetch } from '@/lib/adminApi';
import { formatPrice } from '@/lib/format';

const SEGMENTS = [
  { id: 'all', label: 'All Customers' },
  { id: 'ordered', label: 'Ordered' },
  { id: 'leads', label: 'Not Ordered (Leads)' },
  { id: 'cart', label: 'Items in Bag' },
  { id: 'repeat', label: 'Repeat Buyers' },
];

const SOURCE_LABELS = {
  bag: 'Add to Bag',
  buy: 'Buy Now',
  favorite: 'Saved Wishlist',
  checkout: 'Checkout',
};

function buildReconnectUrl(c) {
  const digits = String(c.phone || '').replace(/\D/g, '');
  if (!digits) return '';
  const firstName = c.name ? c.name.split(' ')[0] : 'there';

  let text;
  if (c.cartItemsCount > 0) {
    text = `Hi ${firstName}! You left ${c.cartTopItem || 'items'} in your Icon Cases bag (${formatPrice(c.cartValue)}). Need help choosing the right phone model or completing your order?`;
  } else if (c.ordersCount > 0) {
    text = `Hi ${firstName}! Thank you for shopping with Icon Cases (${c.lastOrderNumber}). Let us know if you need any matching MagSafe accessories or new cases!`;
  } else if (c.lastProductName) {
    text = `Hi ${firstName}! Thanks for checking out ${c.lastProductName} at Icon Cases. Reply here if you'd like real photos or model availability!`;
  } else {
    text = `Hi ${firstName}! Thanks for visiting Icon Cases & Accessories. Let us know which phone model you use and we'll recommend the best fit!`;
  }

  return `https://wa.me/91${digits}?text=${encodeURIComponent(text)}`;
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    ordered: 0,
    leads: 0,
    withCart: 0,
    repeat: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState('');
  const [segment, setSegment] = useState('all');
  const [source, setSource] = useState('all');
  const [payment, setPayment] = useState('all');
  const [sort, setSort] = useState('recent');
  const [copiedKey, setCopiedKey] = useState('');

  const loadCustomers = useCallback(
    async (isManual = false) => {
      if (isManual) setRefreshing(true);
      try {
        const qs = new URLSearchParams({
          search: search.trim(),
          segment,
          source,
          payment,
          sort,
        }).toString();
        const res = await adminFetch(`/customers?${qs}`);
        setCustomers(res.data || []);
        if (res.summary) setSummary(res.summary);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [search, segment, source, payment, sort]
  );

  useEffect(() => {
    const t = setTimeout(() => {
      loadCustomers(false);
    }, 180);
    return () => clearTimeout(t);
  }, [loadCustomers]);

  const handleCopyPhone = async (key, phone) => {
    try {
      await navigator.clipboard.writeText(`+91${phone}`);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleExportCsv = () => {
    const header = [
      'Name',
      'Mobile',
      'Email',
      'City',
      'State',
      'Source',
      'Orders',
      'Total Spent (INR)',
      'Bag Items',
      'Bag Value (INR)',
      'Wishlist',
      'Last Active',
    ];
    const rows = customers.map((c) => [
      c.name || 'Guest Shopper',
      c.phone ? `+91${c.phone}` : '',
      c.email || '',
      c.city || '',
      c.state || '',
      SOURCE_LABELS[c.source] || c.source,
      c.ordersCount,
      c.totalSpent,
      c.cartItemsCount,
      c.cartValue,
      c.wishlistCount,
      c.lastActiveAt ? new Date(c.lastActiveAt).toISOString().slice(0, 10) : '',
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `icon-customers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AdminShell
      title="Customers"
      subtitle="Site visitors, saved-number leads & buyers — filter and reconnect via WhatsApp"
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={customers.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#d6ddd4] bg-white hover:border-[#123123] text-xs font-medium text-[#123123] disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">CSV</span>
          </button>
          <button
            type="button"
            onClick={() => loadCustomers(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#123123] hover:bg-[#1b4733] text-white text-xs font-medium disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      }
    >
      {loading ? (
        <TableSkeleton rows={6} />
      ) : (
        <div className="space-y-5">
          {/* 4 KPI Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="bg-white rounded-2xl border border-[#e3e8e1] p-4 flex items-center justify-between gap-2">
              <div>
                <p className="text-[10.5px] uppercase tracking-[0.12em] text-[#6d766c] font-semibold">
                  Total Customers
                </p>
                <p className="font-serif text-[30px] leading-tight text-[#111311] mt-0.5 tabular-nums">
                  {summary.total}
                </p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-[#eef2ec] text-[#123123] flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#e3e8e1] p-4 flex items-center justify-between gap-2">
              <div>
                <p className="text-[10.5px] uppercase tracking-[0.12em] text-[#6d766c] font-semibold">
                  Ordered Buyers
                </p>
                <p className="font-serif text-[30px] leading-tight text-[#123123] mt-0.5 tabular-nums">
                  {summary.ordered}
                </p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-[#123123] text-[#e7f991] flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#e3e8e1] p-4 flex items-center justify-between gap-2">
              <div>
                <p className="text-[10.5px] uppercase tracking-[0.12em] text-[#6d766c] font-semibold">
                  Not Ordered Leads
                </p>
                <p className="font-serif text-[30px] leading-tight text-amber-800 mt-0.5 tabular-nums">
                  {summary.leads}
                </p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#e3e8e1] p-4 flex items-center justify-between gap-2">
              <div>
                <p className="text-[10.5px] uppercase tracking-[0.12em] text-[#6d766c] font-semibold">
                  Repeat Buyers
                </p>
                <p className="font-serif text-[30px] leading-tight text-[#111311] mt-0.5 tabular-nums">
                  {summary.repeat}
                </p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-[#eef2ec] text-[#123123] flex items-center justify-center">
                <Repeat className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Filters & Search Bar */}
          <div className="bg-white rounded-2xl border border-[#e3e8e1] p-4 space-y-3.5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              {/* Search */}
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#6d766c] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, mobile, city, product..."
                  className="w-full pl-10 pr-4 py-2 rounded-full border border-[#d6ddd4] bg-[#f8faf7] text-xs focus:outline-none focus:border-[#123123]"
                />
              </div>

              {/* Source, Payment & Sort Dropdowns */}
              <div className="flex flex-wrap items-center gap-2.5">
                <CustomSelect
                  variant="pill"
                  value={source}
                  onChange={setSource}
                  ariaLabel="Filter by entry source"
                  options={[
                    { value: 'all', label: 'All Sources' },
                    { value: 'bag', label: 'Add to Bag' },
                    { value: 'buy', label: 'Buy Now' },
                    { value: 'favorite', label: 'Saved Wishlist' },
                    { value: 'checkout', label: 'Checkout' },
                  ]}
                />

                <CustomSelect
                  variant="pill"
                  value={payment}
                  onChange={setPayment}
                  ariaLabel="Filter by payment method"
                  options={[
                    { value: 'all', label: 'All Payments' },
                    { value: 'phonepe', label: 'Online / PhonePe' },
                    { value: 'cod', label: 'Cash on Delivery' },
                  ]}
                />

                <CustomSelect
                  variant="pill"
                  align="right"
                  value={sort}
                  onChange={setSort}
                  ariaLabel="Sort customers"
                  options={[
                    { value: 'recent', label: 'Recent Activity' },
                    { value: 'spent', label: 'Highest Spend' },
                    { value: 'orders', label: 'Most Orders' },
                    { value: 'newest', label: 'Newest First' },
                  ]}
                />
              </div>
            </div>

            {/* Segment Pills */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {SEGMENTS.map((seg) => (
                <button
                  key={seg.id}
                  type="button"
                  onClick={() => setSegment(seg.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    segment === seg.id
                      ? 'bg-[#123123] text-[#e7f991]'
                      : 'bg-[#f4f6f3] text-[#454e45] hover:bg-[#e5ebe3]'
                  }`}
                >
                  {seg.label}
                </button>
              ))}
            </div>
          </div>

          {/* Customers List */}
          {customers.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#e3e8e1] p-12 text-center">
              <Users className="w-8 h-8 text-[#8f998e] mx-auto mb-3" />
              <p className="font-serif text-[26px] text-[#111311]">No matching customers</p>
              <p className="text-xs text-[#6d766c] mt-1">
                Customers appear here automatically as soon as they enter their mobile number on Bag, Wishlist, or Checkout.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-[#e3e8e1] overflow-hidden">
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#e8ece6] text-[10.5px] uppercase tracking-[0.12em] text-[#6d766c] bg-[#fafbf9]">
                      <th className="py-3.5 px-5 font-semibold">Customer</th>
                      <th className="py-3.5 px-4 font-semibold">Source &amp; Activity</th>
                      <th className="py-3.5 px-4 font-semibold">Bag / Saved</th>
                      <th className="py-3.5 px-4 font-semibold">Orders &amp; Spend</th>
                      <th className="py-3.5 px-5 font-semibold text-right">Reconnect</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eef1ec] text-xs">
                    {customers.map((c) => {
                      const waUrl = buildReconnectUrl(c);
                      return (
                        <tr key={c.key} className="hover:bg-[#fafcf9] transition-colors">
                          <td className="py-3.5 px-5">
                            <p className="font-semibold text-[#111311]">
                              {c.name || 'Guest Shopper'}
                            </p>
                            <p className="font-mono text-[11.5px] text-[#123123] mt-0.5">
                              {c.phone ? `+91 ${c.phone}` : c.email || '—'}
                            </p>
                            {(c.city || c.state) && (
                              <p className="text-[11px] text-[#7c847b] mt-0.5">
                                {[c.city, c.state].filter(Boolean).join(', ')}
                              </p>
                            )}
                          </td>

                          <td className="py-3.5 px-4">
                            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#eef2ec] text-[#123123] text-[10.5px] font-medium">
                              {SOURCE_LABELS[c.source] || c.source}
                            </span>
                            {c.lastProductName && (
                              <p className="text-[11px] text-[#5e655d] mt-1 truncate max-w-[200px]">
                                {c.lastProductName}
                              </p>
                            )}
                            <p className="text-[10.5px] text-[#8a9389] mt-0.5">
                              {c.lastActiveAt
                                ? new Date(c.lastActiveAt).toLocaleDateString('en-IN', {
                                    day: 'numeric',
                                    month: 'short',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })
                                : '—'}
                            </p>
                          </td>

                          <td className="py-3.5 px-4">
                            {c.cartItemsCount > 0 ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 font-medium text-[11px]">
                                <ShoppingBag className="w-3 h-3" />
                                <span>
                                  {c.cartItemsCount} in bag · {formatPrice(c.cartValue)}
                                </span>
                              </span>
                            ) : (
                              <span className="text-[#8a9389]">Bag empty</span>
                            )}
                            {c.wishlistCount > 0 && (
                              <p className="mt-1 text-[11px] text-[#5e655d] inline-flex items-center gap-1 ml-1">
                                <Heart className="w-3 h-3 text-rose-600" />
                                <span>{c.wishlistCount} saved</span>
                              </p>
                            )}
                          </td>

                          <td className="py-3.5 px-4">
                            {c.ordersCount > 0 ? (
                              <>
                                <p className="font-semibold text-[#111311] tabular-nums">
                                  {c.ordersCount} order{c.ordersCount > 1 ? 's' : ''} ·{' '}
                                  {formatPrice(c.totalSpent)}
                                </p>
                                <p className="text-[11px] text-[#6d766c] mt-0.5">
                                  {c.lastOrderNumber} ({c.lastOrderStatus})
                                </p>
                              </>
                            ) : (
                              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#f4f6f3] text-[#6d766c] text-[10.5px]">
                                No order yet
                              </span>
                            )}
                          </td>

                          <td className="py-3.5 px-5">
                            <div className="flex items-center justify-end gap-1.5">
                              {waUrl && (
                                <a
                                  href={waUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#123123] hover:bg-[#1b4733] text-[#e7f991] text-[11px] font-semibold transition-colors"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                  <span>WhatsApp</span>
                                </a>
                              )}
                              {c.phone && (
                                <>
                                  <a
                                    href={`tel:+91${c.phone}`}
                                    aria-label="Call customer"
                                    className="w-8 h-8 rounded-full border border-[#d6ddd4] hover:border-[#123123] flex items-center justify-center text-[#123123]"
                                  >
                                    <Phone className="w-3.5 h-3.5" />
                                  </a>
                                  <button
                                    type="button"
                                    onClick={() => handleCopyPhone(c.key, c.phone)}
                                    aria-label="Copy mobile number"
                                    className="w-8 h-8 rounded-full border border-[#d6ddd4] hover:border-[#123123] flex items-center justify-center text-[#123123]"
                                  >
                                    {copiedKey === c.key ? (
                                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                                    ) : (
                                      <Copy className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden divide-y divide-[#eef1ec]">
                {customers.map((c) => {
                  const waUrl = buildReconnectUrl(c);
                  return (
                    <div key={c.key} className="p-4 space-y-2.5 text-xs">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-[#111311] text-[13.5px]">
                            {c.name || 'Guest Shopper'}
                          </p>
                          <p className="font-mono text-[#123123]">
                            {c.phone ? `+91 ${c.phone}` : c.email || '—'}
                          </p>
                          {(c.city || c.state) && (
                            <p className="text-[11px] text-[#7c847b]">
                              {[c.city, c.state].filter(Boolean).join(', ')}
                            </p>
                          )}
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#eef2ec] text-[#123123] text-[10.5px] font-medium shrink-0">
                          {SOURCE_LABELS[c.source] || c.source}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        {c.ordersCount > 0 ? (
                          <span className="font-semibold text-[#111311]">
                            {c.ordersCount} order(s) · {formatPrice(c.totalSpent)}
                          </span>
                        ) : (
                          <span className="text-amber-800 font-medium">No order yet</span>
                        )}
                        {c.cartItemsCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900">
                            {c.cartItemsCount} in bag · {formatPrice(c.cartValue)}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        {waUrl && (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 py-2 rounded-full bg-[#123123] text-[#e7f991] text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>Reconnect on WhatsApp</span>
                          </a>
                        )}
                        {c.phone && (
                          <a
                            href={`tel:+91${c.phone}`}
                            className="px-4 py-2 rounded-full border border-[#d6ddd4] text-[#123123] font-medium inline-flex items-center gap-1.5"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            <span>Call</span>
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </AdminShell>
  );
}
