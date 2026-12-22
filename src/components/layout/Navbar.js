'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  Search,
  User,
  ShoppingCart,
  Menu,
  X,
  ArrowRight,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { fetchProducts } from '@/lib/api';
import { formatPrice } from '@/lib/format';

const NAV_DROPDOWNS = [
  {
    label: 'Shop',
    items: [
      { title: 'All Cases', href: '/shop', desc: 'Complete case lineup' },
      { title: 'Best Sellers', href: '/shop?bestSeller=true', desc: 'Most-loved silhouettes' },
      { title: 'New Arrivals', href: '/shop?newArrival=true', desc: 'Latest seasonal finishes' },
      { title: 'On Sale', href: '/shop?onSale=true', desc: 'Limited-edition drops' },
    ],
  },
  {
    label: 'Collections',
    items: [
      { title: 'Leather', href: '/collections/leather', desc: 'Italian full-grain hide' },
      { title: 'MagSafe', href: '/collections/magsafe', desc: 'N52 magnetic lock shells' },
      { title: 'Armor', href: '/collections/armor', desc: '600D aramid fiber cases' },
      { title: 'Clear & Bio', href: '/collections/clear-bio', desc: 'Frosted & bio-polymer' },
    ],
  },
  {
    label: 'Pages',
    items: [
      { title: 'Materials & Craft', href: '/about', desc: 'Design philosophy & drop tests' },
      { title: 'Account', href: '/account', desc: 'Profile & order history' },
      { title: 'Shopping Bag', href: '/cart', desc: 'Review your carry' },
      { title: 'Checkout', href: '/checkout', desc: 'Complete your order' },
    ],
  },
  {
    label: 'Features',
    items: [
      { title: 'Atelier Sage Leather', href: '/products/atelier-sage-leather-case', desc: 'Flagship olive-sage leather' },
      { title: 'Frosted Mint Clear', href: '/products/frosted-mint-clear-case', desc: 'Anti-yellow translucent shell' },
      { title: 'Obsidian 600D Aramid', href: '/products/obsidian-600d-aramid-armor', desc: '0.95 mm carbon twill' },
    ],
  },
];

export default function Navbar({ brandName = 'icon', announcementText = '' }) {
  const pathname = usePathname();
  const router = useRouter();
  const { itemCount, openCart } = useCart();
  const { isAuthenticated, user, openAuthModal } = useAuth();

  const [activeDropdown, setActiveDropdown] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState('Shop');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchFocused, setSearchFocused] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const searchInputRef = useRef(null);
  const navRef = useRef(null);

  const isHome = pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      const next = window.scrollY > 36;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    setMobileOpen(false);
    setActiveDropdown(null);
    setSearchOpen(false);
    setSearchFocused(false);
  }, [pathname]);

  // Debounced live search suggestions from MongoDB
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetchProducts({ search: trimmed, limit: 5 });
        setSearchResults(res.data || []);
      } catch {
        setSearchResults([]);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setActiveDropdown(null);
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      router.push(`/shop?search=${encodeURIComponent(trimmed)}`);
      setSearchOpen(false);
      setSearchQuery('');
    } else {
      router.push('/shop');
    }
  };

  return (
    <>
      <header
        ref={navRef}
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      >
        {/* Sleek single-line announcement bar — slides away cleanly on scroll */}
        {announcementText && !scrolled && (
          <div className="bg-forest border-b border-white/10 text-limepill text-center text-[10.5px] sm:text-[11.5px] font-medium h-7 sm:h-8 px-3 flex items-center justify-center tracking-[0.01em] overflow-hidden">
            <span className="truncate">{announcementText}</span>
          </div>
        )}

        <div
          className={`transition-all duration-300 ${
            isHome && !scrolled
              ? 'pt-2.5 sm:pt-3.5 px-3 sm:px-6 lg:px-9'
              : 'pt-2 sm:pt-2.5 px-3 sm:px-6 lg:px-9'
          }`}
        >
        <div
          className={`relative mx-auto max-w-[1400px] h-[46px] sm:h-[50px] md:h-[52px] rounded-[8px] bg-forest text-white flex items-center justify-between px-3.5 sm:px-5 md:px-6 transition-shadow duration-300 ${
            scrolled ? 'shadow-nav bg-forest/95 backdrop-blur-md' : 'shadow-sm'
          }`}
        >
          {/* Left Navigation (Desktop) */}
          <nav className="hidden lg:flex items-center gap-6">
            {NAV_DROPDOWNS.map((group) => {
              const isOpen = activeDropdown === group.label;
              return (
                <div
                  key={group.label}
                  className="relative"
                  onMouseEnter={() => setActiveDropdown(group.label)}
                  onMouseLeave={() => setActiveDropdown(null)}
                >
                  <button
                    type="button"
                    onClick={() => setActiveDropdown(isOpen ? null : group.label)}
                    className="flex items-center gap-1 text-[12.5px] font-normal tracking-[0.01em] text-white/90 hover:text-limepill transition-colors py-3"
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      className={`w-3 h-3 opacity-80 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="absolute top-full left-0 pt-2 w-60 animate-fade-up">
                      <div className="rounded-xl bg-white text-[#111311] shadow-nav border border-surface-border overflow-hidden p-2">
                        {group.items.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            className="flex flex-col px-3.5 py-2.5 rounded-lg hover:bg-sage-wash transition-colors group"
                          >
                            <span className="text-[13px] font-medium text-[#111311] group-hover:text-forest flex items-center justify-between">
                              {item.title}
                              <ArrowRight className="w-3 h-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                            </span>
                            <span className="text-[11px] text-[#6b6e6a] mt-0.5">
                              {item.desc}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            <Link
              href="/accessories"
              className={`text-[12.5px] font-normal tracking-[0.01em] transition-colors py-3 ${
                pathname === '/accessories'
                  ? 'text-limepill font-medium'
                  : 'text-white/90 hover:text-limepill'
              }`}
            >
              Accessories
            </Link>
          </nav>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="lg:hidden p-1.5 -ml-1.5 text-white/90 hover:text-limepill transition-colors"
          >
            <Menu className="w-5 h-5 stroke-[1.8]" />
          </button>

          {/* Centered Brand Logo */}
          <Link
            href="/"
            className="absolute left-1/2 -translate-x-1/2 font-serif text-[24px] sm:text-[27px] md:text-[29px] leading-none tracking-[-0.02em] text-white hover:opacity-90 transition-opacity select-none"
          >
            {brandName || 'icon'}
          </Link>

          {/* Right Action Controls */}
          <div className="flex items-center gap-1.5 sm:gap-3 md:gap-4">
            {/* Search prompt with live MongoDB suggestions */}
            <div className="relative hidden md:block">
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center gap-2 border-b border-transparent focus-within:border-white/40 transition-colors"
              >
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="What are you looking for?"
                  className="w-[155px] xl:w-[175px] bg-transparent text-[12px] text-white placeholder:text-white/65 focus:outline-none py-1"
                />
                <button
                  type="submit"
                  aria-label="Search mobile cases"
                  className="text-white/90 hover:text-limepill transition-colors"
                >
                  <Search className="w-[15px] h-[15px] stroke-[1.8]" />
                </button>
              </form>

              {searchFocused && searchQuery.trim().length >= 2 && (
                <div className="absolute right-0 top-full mt-3 w-72 rounded-xl bg-white text-[#111311] shadow-nav border border-surface-border overflow-hidden p-2 animate-fade-up">
                  {searchResults.length === 0 ? (
                    <p className="px-3 py-4 text-xs text-center text-[#6b6e6a]">
                      No cases found for “{searchQuery.trim()}”
                    </p>
                  ) : (
                    <>
                      {searchResults.map((p) => (
                        <Link
                          key={p._id}
                          href={`/products/${p.slug}`}
                          onClick={() => {
                            setSearchFocused(false);
                            setSearchQuery('');
                          }}
                          className="flex items-center gap-3 px-2.5 py-2 rounded-lg hover:bg-sage-wash transition-colors"
                        >
                          <div className="w-10 h-10 rounded-md bg-surface-card p-1 flex items-center justify-center shrink-0">
                            <img src={p.image} alt={p.name} className="w-full h-full object-contain" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[12.5px] font-medium truncate">{p.name}</p>
                            <p className="text-[11px] text-[#6b6e6a]">
                              {p.category} · {formatPrice(p.price)}
                            </p>
                          </div>
                        </Link>
                      ))}
                      <button
                        type="submit"
                        onClick={handleSearchSubmit}
                        className="mt-1 w-full py-2 text-[11.5px] font-medium text-forest hover:bg-sage-wash rounded-lg transition-colors"
                      >
                        View all results for “{searchQuery.trim()}” →
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Mobile search icon */}
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Toggle search"
              className="md:hidden text-white/90 hover:text-limepill transition-colors p-1"
            >
              <Search className="w-[17px] h-[17px] stroke-[1.8]" />
            </button>

            {/* User Account — opens Sign In Modal when logged out */}
            {isAuthenticated ? (
              <Link
                href="/account"
                aria-label={`Account (${user?.name})`}
                className="relative text-white/90 hover:text-limepill transition-colors p-1"
              >
                <User className="w-[17px] h-[17px] stroke-[1.7]" />
                <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-limepill" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                aria-label="Sign in"
                className="relative text-white/90 hover:text-limepill transition-colors p-1"
              >
                <User className="w-[17px] h-[17px] stroke-[1.7]" />
              </button>
            )}

            {/* Cart Button with lime badge */}
            <button
              type="button"
              onClick={openCart}
              aria-label={`Shopping bag with ${itemCount} items`}
              className="relative text-white/95 hover:text-limepill transition-colors p-1 pr-2"
            >
              <ShoppingCart className="w-[17px] h-[17px] stroke-[1.7]" />
              <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-limepill text-forest text-[10px] font-bold flex items-center justify-center leading-none">
                {itemCount}
              </span>
            </button>
          </div>
        </div>
        </div>

        {/* Clean Mobile Search Modal */}
        {searchOpen && (
          <div className="md:hidden fixed inset-0 z-[85] flex items-start justify-center p-4 pt-20">
            <div
              className="absolute inset-0 bg-[#0b1a12]/55 backdrop-blur-[2px]"
              onClick={() => setSearchOpen(false)}
            />
            <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-surface-border overflow-hidden animate-modal-in">
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center gap-2.5 px-4 py-3 border-b border-[#edf0eb]"
              >
                <Search className="w-4 h-4 text-[#6b6e6a] shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search leather, MagSafe, armor..."
                  className="flex-1 text-sm text-[#111311] bg-transparent focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="w-7 h-7 rounded-full hover:bg-surface-card flex items-center justify-center text-[#6b6e6a]"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>
              {searchQuery.trim().length >= 2 && (
                <div className="p-2 max-h-72 overflow-y-auto">
                  {searchResults.length === 0 ? (
                    <p className="py-6 text-xs text-center text-[#6b6e6a]">
                      No cases found for “{searchQuery.trim()}”
                    </p>
                  ) : (
                    searchResults.map((p) => (
                      <Link
                        key={p._id}
                        href={`/products/${p.slug}`}
                        onClick={() => {
                          setSearchOpen(false);
                          setSearchQuery('');
                        }}
                        className="flex items-center gap-3 px-2.5 py-2 rounded-xl hover:bg-sage-wash transition-colors"
                      >
                        <img src={p.image} alt={p.name} className="w-10 h-10 object-contain rounded-lg bg-surface-card p-1" />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-[#111311] truncate">{p.name}</p>
                          <p className="text-[11px] text-[#6b6e6a]">{formatPrice(p.price)}</p>
                        </div>
                      </Link>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Drawer Navigation — simple, clean, standard accordion menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div
            className="absolute inset-0 bg-black/45"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute top-0 left-0 bottom-0 w-[82%] max-w-[320px] bg-white shadow-2xl flex flex-col">
            {/* Clean Minimal Header */}
            <div className="flex items-center justify-between px-5 h-[58px] border-b border-[#eaede8] shrink-0">
              <Link
                href="/"
                className="font-serif text-[26px] leading-none tracking-[-0.02em] text-forest"
                onClick={() => setMobileOpen(false)}
              >
                {brandName || 'icon'}
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="w-9 h-9 -mr-1.5 rounded-full hover:bg-surface-card text-[#111311] flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5 stroke-[1.6]" />
              </button>
            </div>

            {/* Clean Standard Accordion Rows */}
            <nav className="flex-1 overflow-y-auto px-5 py-2 divide-y divide-[#eef1ec]">
              {NAV_DROPDOWNS.map((group) => {
                const isExp = mobileExpanded === group.label;
                return (
                  <div key={group.label} className="py-1">
                    <button
                      type="button"
                      onClick={() =>
                        setMobileExpanded(isExp ? null : group.label)
                      }
                      aria-expanded={isExp}
                      className="w-full py-3.5 flex items-center justify-between text-[15px] font-medium text-[#111311]"
                    >
                      <span>{group.label}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#6d766c] transition-transform duration-200 ${
                          isExp ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {isExp && (
                      <div className="pb-3 pl-1 space-y-0.5">
                        {group.items.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            className="block py-2 px-2 rounded-md text-[14px] text-[#4e554d] hover:bg-sage-wash hover:text-forest transition-colors"
                          >
                            {item.title}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Direct standard shortcut links */}
              <div className="py-1 border-b border-[#ecefe9]">
                <Link
                  href="/accessories"
                  onClick={() => setMobileOpen(false)}
                  className="block py-3.5 text-[15px] font-medium text-[#111311] hover:text-forest transition-colors"
                >
                  Accessories &amp; Gadgets
                </Link>
              </div>
              <div className="py-1">
                <Link
                  href="/about"
                  onClick={() => setMobileOpen(false)}
                  className="block py-3.5 text-[15px] font-medium text-[#111311] hover:text-forest transition-colors"
                >
                  About
                </Link>
              </div>
            </nav>

            {/* Clean Standard Footer Actions */}
            <div className="p-5 pb-safe border-t border-[#eaede8] bg-surface-soft space-y-3 shrink-0">
              <div className="grid grid-cols-2 gap-2.5">
                {isAuthenticated ? (
                  <Link
                    href="/account"
                    onClick={() => setMobileOpen(false)}
                    className="h-10 rounded-full border border-[#d6ddd4] bg-white text-[13px] font-medium text-[#111311] flex items-center justify-center gap-2"
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Account</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      openAuthModal('login');
                    }}
                    className="h-10 rounded-full border border-[#d6ddd4] bg-white text-[13px] font-medium text-[#111311] flex items-center justify-center gap-2"
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Sign in</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openCart();
                  }}
                  className="h-10 rounded-full border border-[#d6ddd4] bg-white text-[13px] font-medium text-[#111311] flex items-center justify-center gap-2"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>Bag ({itemCount})</span>
                </button>
              </div>

              <Link
                href="/shop"
                onClick={() => setMobileOpen(false)}
                className="w-full h-11 rounded-full bg-forest text-white text-[13.5px] font-medium flex items-center justify-center gap-2 hover:bg-forest-light transition-colors"
              >
                <span>Shop All Cases</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
