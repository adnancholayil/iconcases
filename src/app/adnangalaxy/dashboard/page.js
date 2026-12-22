'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  DollarSign,
  ShoppingBag,
  Package,
  FolderKanban,
  Tag,
  Mail,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import CustomSelect from '@/components/ui/CustomSelect';
import { adminFetch } from '@/lib/adminApi';
import { formatDate, formatPrice } from '@/lib/format';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState('');

  const loadStats = async () => {
    try {
      const res = await adminFetch('/dashboard');
      setStats(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const handleStatusChange = async (orderId, status) => {
    setUpdatingId(orderId);
    try {
      await adminFetch(`/orders/${orderId}/status`, {
        method: 'PATCH',
        body: { status },
      });
      await loadStats();
    } finally {
      setUpdatingId('');
    }
  };

  const cards = [
    {
      label: 'Total Revenue',
      value: formatPrice(stats?.totalRevenue || 0),
      sub: `Avg order ${formatPrice(stats?.avgOrderValue || 0)}`,
      icon: DollarSign,
      accent: 'bg-[#123123] text-[#e7f991]',
    },
    {
      label: 'Orders',
      value: stats?.totalOrders ?? 0,
      sub: 'Live MongoDB orders',
      icon: ShoppingBag,
      accent: 'bg-[#eef2ec] text-[#123123]',
    },
    {
      label: 'Products',
      value: stats?.totalProducts ?? 0,
      sub: `${stats?.totalCategories ?? 0} categories`,
      icon: Package,
      accent: 'bg-[#eef2ec] text-[#123123]',
    },
    {
      label: 'Active Offers',
      value: stats?.activeOffers ?? 0,
      sub: `${stats?.totalSubscribers ?? 0} subscribers`,
      icon: Tag,
      accent: 'bg-[#eef2ec] text-[#123123]',
    },
  ];

  return (
    <AdminShell
      title="Dashboard"
      subtitle="Real-time overview of Icon sales, inventory, and storefront settings"
      actions={
        <Link
          href="/adnangalaxy/products"
          className="px-4 py-2 rounded-lg bg-[#123123] hover:bg-[#1b4733] text-white text-xs font-medium transition-colors"
        >
          + Add Product
        </Link>
      }
    >
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-white animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* KPI Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="bg-white rounded-2xl border border-[#e3e8e1] p-5 flex items-start justify-between gap-3"
                >
                  <div>
                    <p className="text-xs text-[#6d766c] font-medium">{card.label}</p>
                    <p className="font-serif text-[34px] leading-tight text-[#111311] mt-1">
                      {card.value}
                    </p>
                    <p className="text-[11px] text-[#7c857b] mt-1">{card.sub}</p>
                  </div>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.accent}`}>
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { href: '/adnangalaxy/products', label: 'Manage Products', icon: Package },
              { href: '/adnangalaxy/categories', label: 'Edit Categories', icon: FolderKanban },
              { href: '/adnangalaxy/banners', label: 'Header Images', icon: ArrowRight },
              { href: '/adnangalaxy/theme', label: 'Color Theme', icon: Mail },
            ].map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="bg-white hover:bg-[#eef2ec] border border-[#e3e8e1] rounded-xl px-4 py-3.5 text-xs font-medium text-[#123123] flex items-center justify-between transition-colors"
              >
                <span>{action.label}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ))}
          </div>

          {/* Recent Orders + Low Stock */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 bg-white rounded-2xl border border-[#e3e8e1] overflow-hidden">
              <div className="px-5 py-4 border-b border-[#e3e8e1] flex items-center justify-between">
                <h2 className="font-serif text-[24px] leading-none text-[#111311]">
                  Recent orders
                </h2>
                <Link
                  href="/adnangalaxy/orders"
                  className="text-xs font-medium text-[#123123] hover:underline"
                >
                  View all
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
                          <td className="px-5 py-3.5 font-semibold text-[#111311]">
                            {order.orderNumber}
                          </td>
                          <td className="px-5 py-3.5 text-[#4e564d]">
                            {order.shippingAddress?.fullName}
                          </td>
                          <td className="px-5 py-3.5 text-[#6d756c]">
                            {formatDate(order.createdAt)}
                          </td>
                          <td className="px-5 py-3.5 font-semibold text-[#123123]">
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
                                'Processing',
                                'Packed',
                                'Shipped',
                                'Out for Delivery',
                                'Delivered',
                                'Cancelled',
                              ]}
                              ariaLabel="Update order status"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="lg:col-span-4 bg-white rounded-2xl border border-[#e3e8e1] overflow-hidden">
              <div className="px-5 py-4 border-b border-[#e3e8e1] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#b94a3e]" />
                <h2 className="font-serif text-[24px] leading-none text-[#111311]">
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
                    <li key={p._id} className="px-5 py-3.5 flex items-center gap-3">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-10 h-10 object-contain rounded-lg bg-[#f4f4f4] p-1"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-[#111311] truncate">{p.name}</p>
                        <p className="text-[11px] text-[#6d756c]">{p.sku}</p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#b94a3e]/10 text-[#b94a3e] text-[11px] font-semibold">
                        {p.countInStock} left
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
