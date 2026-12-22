'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Bookmark, CheckCircle2, LogOut, Package, ArrowRight, X, MapPin } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { fetchAddresses, fetchMyOrders, fetchProducts } from '@/lib/api';
import { formatDate, formatPrice } from '@/lib/format';
import ProductCard from '@/components/ui/ProductCard';
import Pagination from '@/components/ui/Pagination';
import AddressBookSection from '@/components/account/AddressBookSection';

export default function AccountPage() {
  const { user, loading, isAuthenticated, logout, openAuthModal } = useAuth();
  const { refreshCart, showToast } = useCart();

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [addresses, setAddresses] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [activeSection, setActiveSection] = useState('orders');
  const [savedProducts, setSavedProducts] = useState([]);
  const [savedPage, setSavedPage] = useState(1);
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 1024);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      openAuthModal('login');
    }
  }, [loading, isAuthenticated, openAuthModal]);

  useEffect(() => {
    if (isAuthenticated) {
      setOrdersLoading(true);
      fetchMyOrders()
        .then((res) => setOrders(res.data || []))
        .catch(() => setOrders([]))
        .finally(() => setOrdersLoading(false));

      fetchAddresses()
        .then((res) => setAddresses(res.data || []))
        .catch(() => setAddresses([]));

      try {
        const slugs = JSON.parse(window.localStorage.getItem('covera_favorites') || '[]');
        if (slugs.length > 0) {
          fetchProducts()
            .then((res) => {
              const all = res.data || [];
              setSavedProducts(all.filter((p) => slugs.includes(p.slug)));
            })
            .catch(() => setSavedProducts([]));
        } else {
          setSavedProducts([]);
        }
      } catch {
        setSavedProducts([]);
      }
    }
  }, [isAuthenticated]);

  if (loading) {
    return (
      <div className="mx-auto max-w-lg px-5 pt-40 pb-24 text-center text-sm text-[#6b6e6a]">
        Loading account...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-md px-5 pt-36 pb-24 text-center">
        <p className="text-[11px] uppercase tracking-[0.2em] text-forest font-semibold mb-2">
          MEMBER ACCESS
        </p>
        <h1 className="font-serif text-[46px] sm:text-[52px] leading-none text-[#111311]">
          Your account
        </h1>
        <p className="mt-3 text-sm text-[#6b6e6a] max-w-sm mx-auto">
          Sign in to track your mobile case orders, saved favorites, and checkout faster.
        </p>
        <div className="mt-7 flex items-center justify-center">
          <button
            type="button"
            onClick={() => openAuthModal('auto')}
            className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-forest hover:bg-forest-light text-white text-sm font-medium transition-colors"
          >
            Sign In or Register
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1140px] px-4 sm:px-8 lg:px-10 pt-28 md:pt-32 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-surface-border">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-forest font-medium mb-2">
            YOUR ACCOUNT
          </p>
          <h1 className="font-serif text-[44px] sm:text-[54px] leading-none text-[#111311]">
            Hello, {user.name}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-[#6b6e6a]">
            <span>{user.email || user.phone}</span>
            {user.email && user.phone && <span className="text-[#cbd3c9]">•</span>}
            {user.email && user.phone && <span>{user.phone}</span>}
            {(user.emailVerified || user.phoneVerified) && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-forest/10 text-forest text-[10.5px] font-semibold">
                <CheckCircle2 className="w-3 h-3" />
                Verified
              </span>
            )}
          </div>
        </div>

        <button
          onClick={() => {
            logout();
            refreshCart();
            showToast('Signed out');
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-surface-border text-xs font-medium hover:border-forest hover:text-forest transition-colors self-start"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>

      <section className="mt-8 sm:mt-10">
        {/* Account Section Tabs */}
        <div className="flex items-center gap-2 mb-7 border-b border-surface-border pb-3 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveSection('orders')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              activeSection === 'orders'
                ? 'bg-forest text-white'
                : 'bg-surface-card text-[#4c514b] hover:bg-sage-wash'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            Order history ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('addresses')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              activeSection === 'addresses'
                ? 'bg-forest text-white'
                : 'bg-surface-card text-[#4c514b] hover:bg-sage-wash'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            Addresses ({addresses.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('saved')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              activeSection === 'saved'
                ? 'bg-forest text-white'
                : 'bg-surface-card text-[#4c514b] hover:bg-sage-wash'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            Saved favorites ({savedProducts.length})
          </button>
        </div>

        {activeSection === 'addresses' ? (
          <AddressBookSection
            addresses={addresses}
            setAddresses={setAddresses}
            user={user}
            showToast={showToast}
          />
        ) : activeSection === 'saved' ? (
          savedProducts.length === 0 ? (
            <div className="rounded-[20px] bg-surface-soft border border-surface-border p-12 text-center">
              <Bookmark className="w-8 h-8 text-[#6b6e6a] mx-auto mb-3 stroke-[1.5]" />
              <p className="font-serif text-[28px] text-[#111311] mb-1">
                No saved favorites yet
              </p>
              <p className="text-sm text-[#6b6e6a] mb-6">
                Tap Save on any mobile case page to keep it here for later.
              </p>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-forest text-white text-sm font-medium"
              >
                Browse Cases
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            (() => {
              const pageSize = isDesktop ? 12 : 6;
              const totalPages = Math.max(1, Math.ceil(savedProducts.length / pageSize));
              const safePage = Math.min(savedPage, totalPages);
              const visibleSaved = savedProducts.slice(
                (safePage - 1) * pageSize,
                safePage * pageSize
              );
              return (
                <>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                    {visibleSaved.map((product) => (
                      <ProductCard key={product._id} product={product} />
                    ))}
                  </div>
                  <Pagination
                    currentPage={safePage}
                    totalPages={totalPages}
                    totalItems={savedProducts.length}
                    pageSize={pageSize}
                    onPageChange={(next) => {
                      setSavedPage(next);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                </>
              );
            })()
          )
        ) : ordersLoading ? (
          <p className="text-sm text-[#6b6e6a]">Loading your orders...</p>
        ) : orders.length === 0 ? (
          <div className="rounded-[20px] bg-surface-soft border border-surface-border p-12 text-center">
            <Package className="w-8 h-8 text-[#6b6e6a] mx-auto mb-3 stroke-[1.5]" />
            <p className="font-serif text-[28px] text-[#111311] mb-1">
              No orders placed yet
            </p>
            <p className="text-sm text-[#6b6e6a] mb-6">
              Once you complete a checkout, your order summary will appear here.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-forest text-white text-sm font-medium"
            >
              Start Shopping
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <button
                key={order._id}
                type="button"
                onClick={() => setSelectedOrder(order)}
                className="w-full text-left rounded-[18px] border border-surface-border hover:border-forest/50 bg-white p-6 transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-surface-border">
                  <div>
                    <p className="text-sm font-semibold text-[#111311]">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-[#6b6e6a] mt-0.5">
                      Placed {formatDate(order.createdAt)} · Tap to view receipt
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-full bg-sage-wash text-forest text-xs font-medium">
                      {order.status}
                    </span>
                    <span className="text-base font-semibold text-forest">
                      {formatPrice(order.totalPrice)}
                    </span>
                  </div>
                </div>
                <div className="pt-4 flex flex-wrap gap-3">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${item.product}-${idx}`}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-surface-card text-xs"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-8 h-8 object-contain"
                      />
                      <span className="font-medium text-[#111311]">
                        {item.name}
                        {item.deviceModel ? ` (${item.deviceModel})` : ''}
                      </span>
                      <span className="text-[#6b6e6a]">×{item.quantity}</span>
                    </div>
                  ))}
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Order Receipt Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-[95] flex items-end sm:items-center justify-center p-0 sm:p-5"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="absolute inset-0 bg-[#0b1a12]/60 backdrop-blur-[3px]"
            onClick={() => setSelectedOrder(null)}
          />
          <div className="relative w-full sm:max-w-lg bg-white rounded-t-[24px] sm:rounded-[24px] shadow-2xl overflow-hidden animate-modal-in pb-safe sm:pb-0">
            <div className="px-6 py-5 border-b border-[#edf0eb] flex items-center justify-between">
              <div>
                <p className="text-[10.5px] uppercase tracking-[0.18em] text-forest font-semibold">
                  Order Receipt
                </p>
                <h2 className="font-serif text-[28px] leading-none text-[#111311] mt-1">
                  {selectedOrder.orderNumber}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close receipt"
                className="w-8 h-8 rounded-full bg-surface-card hover:bg-sage-wash flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#6b6e6a]">Placed {formatDate(selectedOrder.createdAt)}</span>
                <span className="px-3 py-1 rounded-full bg-sage-wash text-forest font-medium">
                  {selectedOrder.status}
                </span>
              </div>

              <div className="space-y-2.5 border-y border-[#edf0eb] py-4">
                {selectedOrder.items.map((item, idx) => (
                  <div key={`${item.product}-${idx}`} className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-surface-card p-1.5 flex items-center justify-center shrink-0">
                      <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#111311] truncate">{item.name}</p>
                      <p className="text-[11px] text-[#6b6e6a]">
                        {item.deviceModel || 'iPhone 16 Pro'}
                        {item.colorName ? ` · ${item.colorName}` : ''} ×{item.quantity}
                      </p>
                    </div>
                    <span className="text-sm font-semibold">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-start gap-2.5 text-xs text-[#4f564e]">
                <MapPin className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-[#111311]">{selectedOrder.shippingAddress?.fullName}</p>
                  <p>
                    {selectedOrder.shippingAddress?.address}, {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} {selectedOrder.shippingAddress?.postalCode}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#edf0eb] space-y-1.5 text-sm">
                <div className="flex justify-between text-[#6b6e6a]">
                  <span>Subtotal</span>
                  <span>{formatPrice(selectedOrder.subtotal)}</span>
                </div>
                {selectedOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-forest font-medium">
                    <span>Discount ({selectedOrder.discountCode})</span>
                    <span>−{formatPrice(selectedOrder.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#6b6e6a]">
                  <span>Shipping</span>
                  <span>{selectedOrder.shippingPrice === 0 ? 'Free' : formatPrice(selectedOrder.shippingPrice)}</span>
                </div>
                {selectedOrder.codFee > 0 && (
                  <div className="flex justify-between text-amber-800 font-medium">
                    <span>COD Handling Fee</span>
                    <span>+{formatPrice(selectedOrder.codFee)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-2 font-semibold text-base text-forest">
                  <span>Total {selectedOrder.paymentStatus === 'Paid' ? 'Paid' : 'Amount'}</span>
                  <span>{formatPrice(selectedOrder.totalPrice)}</span>
                </div>
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <p className="text-[11px] text-[#6b6e6a]">
                  {selectedOrder.paymentMethod}
                  {selectedOrder.paymentStatus ? ` · ${selectedOrder.paymentStatus}` : ''}
                  {selectedOrder.tracking?.trackingId
                    ? ` · AWB: ${selectedOrder.tracking.trackingId}`
                    : ''}
                </p>
                <Link
                  href={`/track?order=${encodeURIComponent(selectedOrder.orderNumber)}`}
                  className="w-full h-11 rounded-full bg-forest hover:bg-forest-light text-white text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors"
                >
                  Track Live Status
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
