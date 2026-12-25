'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Package,
  Watch,
  FolderKanban,
  Tag,
  Image as ImageIcon,
  Palette,
  ShoppingBag,
  Users,
  MessageSquareHeart,
  Mail,
  LogOut,
  Menu,
  X,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { adminFetch, getAdminToken, setAdminToken } from '@/lib/adminApi';
import { ShellSkeleton } from '@/components/admin/AdminSkeleton';
import AdminAlerts from '@/components/admin/AdminAlerts';
import AdminInstallButton from '@/components/admin/AdminPwaControls';

// In-memory cache so switching admin sidebar pages is instant (0ms spinner)
let cachedAuthToken = '';
let cachedAdminUser = null;

const NAV_ITEMS = [
  { href: '/adnangalaxy/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/adnangalaxy/products', label: 'Mobile Cases', icon: Package },
  { href: '/adnangalaxy/accessories', label: 'Accessories', icon: Watch },
  { href: '/adnangalaxy/categories', label: 'Categories', icon: FolderKanban },
  { href: '/adnangalaxy/offers', label: 'Offers & Promos', icon: Tag },
  { href: '/adnangalaxy/banners', label: 'Header Images', icon: ImageIcon },
  { href: '/adnangalaxy/theme', label: 'Color Theme', icon: Palette },
  { href: '/adnangalaxy/orders', label: 'Orders', icon: ShoppingBag },
  { href: '/adnangalaxy/customers', label: 'Customers', icon: Users },
  { href: '/adnangalaxy/reviews', label: 'Reviews & Media', icon: MessageSquareHeart },
  { href: '/adnangalaxy/subscribers', label: 'Subscribers', icon: Mail },
];

export default function AdminShell({ title, subtitle, actions, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [admin, setAdmin] = useState(() => {
    const t = typeof window !== 'undefined' ? getAdminToken() : '';
    return t && t === cachedAuthToken ? cachedAdminUser : null;
  });
  const [checking, setChecking] = useState(() => {
    const t = typeof window !== 'undefined' ? getAdminToken() : '';
    return !(t && t === cachedAuthToken && cachedAdminUser);
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const verify = async () => {
      const token = getAdminToken();
      if (!token) {
        cachedAuthToken = '';
        cachedAdminUser = null;
        router.replace('/adnangalaxy');
        return;
      }
      if (token === cachedAuthToken && cachedAdminUser) {
        if (active) {
          setAdmin(cachedAdminUser);
          setChecking(false);
        }
        return;
      }
      try {
        const res = await adminFetch('/auth/me');
        if (res.data?.role !== 'admin') {
          cachedAuthToken = '';
          cachedAdminUser = null;
          setAdminToken('');
          router.replace('/adnangalaxy');
          return;
        }
        cachedAuthToken = token;
        cachedAdminUser = res.data;
        if (active) {
          setAdmin(res.data);
          setChecking(false);
        }
      } catch {
        cachedAuthToken = '';
        cachedAdminUser = null;
        setAdminToken('');
        router.replace('/adnangalaxy');
      }
    };
    verify();
    return () => {
      active = false;
    };
  }, [router]);

  const handleLogout = () => {
    cachedAuthToken = '';
    cachedAdminUser = null;
    setAdminToken('');
    router.replace('/adnangalaxy');
  };

  if (checking) {
    return <ShellSkeleton />;
  }

  return (
    <div className="min-h-screen bg-[#f4f6f3] text-[#111311] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-[#0f261b] text-white border-r border-white/10 sticky top-0 h-screen">
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <div>
            <p className="font-serif text-[28px] leading-none tracking-[-0.02em]">
              icon
            </p>
            <p className="text-[10px] uppercase tracking-[0.18em] text-[#e7f991] mt-1 font-medium">
              Admin Console
            </p>
          </div>
          <ShieldCheck className="w-4 h-4 text-[#e7f991]/80" />
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[13px] font-medium transition-colors ${
                  active
                    ? 'bg-[#e7f991] text-[#0f261b]'
                    : 'text-white/75 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4 stroke-[1.9] shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2.5">
          <AdminInstallButton variant="sidebar" />
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white/90 transition-colors"
          >
            <span>Open Live Store</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <div className="px-2 pt-1 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-medium text-white truncate">
                {admin?.name || 'Admin'}
              </p>
              <p className="text-[10.5px] text-white/55 truncate">
                {admin?.email}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              className="p-2 rounded-lg text-white/70 hover:text-[#e7f991] hover:bg-white/10 transition-colors shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[85%] h-full bg-[#0f261b] text-white flex flex-col">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <span className="font-serif text-[26px]">icon</span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 text-white/80"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium ${
                      active
                        ? 'bg-[#e7f991] text-[#0f261b]'
                        : 'text-white/80 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="p-4 border-t border-white/10 space-y-2.5">
              <AdminInstallButton variant="sidebar" />
              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-2.5 rounded-lg bg-white/10 text-xs font-medium flex items-center justify-center gap-2"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#e2e7e0] px-4 sm:px-7 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 rounded-lg border border-[#dce2da] text-[#123123]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="font-serif text-[26px] sm:text-[32px] leading-none text-[#111311] truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-[#687167] mt-1 truncate">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="lg:hidden">
              <AdminInstallButton variant="header" />
            </span>
            <AdminAlerts />
            {actions}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-7 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
