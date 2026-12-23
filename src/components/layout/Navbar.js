'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  Search,
  Package,
  ShoppingCart,
  Menu,
  X,
  ArrowRight,
  Download,
  Heart,
  Instagram,
  MessageCircle,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { usePwa } from '@/components/ui/PwaManager';
import { fetchProducts } from '@/lib/api';
import { getFavorites } from '@/lib/storage';
import { formatPrice } from '@/lib/format';

const SEARCH_PAGES = [
  { title: 'Shop All Cases', href: '/shop', keywords: 'shop cases cover all products mobile phone' },
  { title: 'Accessories & Gadgets', href: '/accessories', keywords: 'accessories watch ring earbuds charger power bank gadgets tech' },
  { title: 'Leather Series', href: '/collections/leather', keywords: 'leather atelier italian sage' },
  { title: 'MagSafe Series', href: '/collections/magsafe', keywords: 'magsafe magnetic ring wireless charger' },
  { title: 'Aramid Armor', href: '/collections/armor', keywords: 'armor aramid carbon slim black' },
  { title: 'Clear & Bio-Flex', href: '/collections/clear-bio', keywords: 'clear frosted mint bio eco transparent' },
  { title: 'Saved Items / Wishlist', href: '/wishlist', keywords: 'wishlist saved favorites heart likes' },
  { title: 'Track Order', href: '/track', keywords: 'track order status delivery courier shipment' },
  { title: 'Shopping Bag / Cart', href: '/cart', keywords: 'cart bag checkout buy' },
  { title: 'Checkout', href: '/checkout', keywords: 'checkout pay order cod phonepe' },
  { title: 'About / Materials & Craft', href: '/about', keywords: 'about story materials craft drop test' },
  { title: 'Contact Us', href: '/contact', keywords: 'contact whatsapp instagram email support help call 7448739202' },
  { title: 'FAQ / Help', href: '/faq', keywords: 'faq questions help guide size compatibility' },
  { title: 'Shipping & Delivery Policy', href: '/shipping', keywords: 'shipping delivery days courier dispatch' },
  { title: '3-Day Return & Refund Policy', href: '/returns', keywords: 'return refund exchange damage model change 3 day' },
  { title: 'Privacy Policy', href: '/privacy', keywords: 'privacy data policy' },
  { title: 'Terms & Conditions', href: '/terms', keywords: 'terms conditions legal' },
];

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
      { title: 'Saved Items', href: '/wishlist', desc: 'Your favourited picks' },
      { title: 'Track Order', href: '/track', desc: 'Live shipment status' },
      { title: 'Contact Us', href: '/contact', desc: 'WhatsApp, Instagram & Email' },
      { title: 'FAQ', href: '/faq', desc: 'Sizing, returns & delivery' },
    ],
  },
  {
    label: 'Features',
    items: [
      { title: 'Atelier Sage Leather', href: '/products/sage-leather', desc: 'Flagship olive-sage leather' },
      { title: 'Frosted Mint Clear', href: '/products/frosted-mint', desc: 'Anti-yellow translucent shell' },
      { title: 'Obsidian 600D Aramid', href: '/products/obsidian-aramid', desc: '0.95 mm carbon twill' },
    ],
  },
];

export default function Navbar({ brandName = 'icon', announcementText = '' }) {
  const pathname = usePathname();
  const router = useRouter();
  const { itemCount, openCart } = useCart();
  const { canInstall, triggerInstall } = usePwa();

  const [activeDropdown, setActiveDropdown] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState('Shop');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchFocused, setSearchFocused] = useState(false);
  const [savedCount, setSavedCount] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const searchInputRef = useRef(null);
  const navRef = useRef(null);

  const isHome = pathname === '/';

  useEffect(() => {
    const syncFavs = () => setSavedCount(getFavorites().length);
    syncFavs();
    window.addEventListener('icon:favorites-change', syncFavs);
    window.addEventListener('storage', syncFavs);
    return () => {
      window.removeEventListener('icon:favorites-change', syncFavs);
      window.removeEventListener('storage', syncFavs);
    };
  }, []);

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

  // Debounced live search suggestions from MongoDB (products) + instant client match (pages/sections)
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 1) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetchProducts({ search: trimmed, limit: 6 });
        setSearchResults(res.data || []);
      } catch {
        setSearchResults([]);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const trimmedSearch = searchQuery.trim().toLowerCase();
  const matchedPages = trimmedSearch
    ? SEARCH_PAGES.filter(
        (pg) =>
          pg.title.toLowerCase().includes(trimmedSearch) ||
          pg.keywords.includes(trimmedSearch)
      ).slice(0, 5)
    : [];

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

              {searchFocused && searchQuery.trim().length >= 1 && (
                <div className="absolute right-0 top-full mt-3 w-80 max-h-[75vh] overflow-y-auto rounded-xl bg-white text-[#111311] shadow-nav border border-surface-border p-2 animate-fade-up">
                  {matchedPages.length === 0 && searchResults.length === 0 ? (
                    <p className="px-3 py-4 text-xs text-center text-[#6b6e6a]">
                      No matches found for “{searchQuery.trim()}”
                    </p>
                  ) : (
                    <>
                      {searchResults.length > 0 && (
                        <div className="mb-1.5">
                          <p className="px-2.5 pt-1 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7c807a]">
                            Products
                          </p>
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
                        </div>
                      )}

                      {matchedPages.length > 0 && (
                        <div className={searchResults.length > 0 ? 'pt-1.5 border-t border-[#ecefe9]' : ''}>
                          <p className="px-2.5 pt-1 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7c807a]">
                            Pages &amp; Sections
                          </p>
                          {matchedPages.map((pg) => (
                            <Link
                              key={pg.href}
                              href={pg.href}
                              onClick={() => {
                                setSearchFocused(false);
                                setSearchQuery('');
                              }}
                              className="flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-sage-wash text-[12.5px] font-medium text-[#111311] transition-colors"
                            >
                              <span>{pg.title}</span>
                              <ArrowRight className="w-3.5 h-3.5 text-[#7c807a]" />
                            </Link>
                          ))}
                        </div>
                      )}

                      <button
                        type="submit"
                        onClick={handleSearchSubmit}
                        className="mt-1.5 w-full py-2 text-[11.5px] font-medium text-forest hover:bg-sage-wash rounded-lg transition-colors border-t border-[#ecefe9]"
                      >
                        Search catalog for “{searchQuery.trim()}” →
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

            {/* Saved Wishlist shortcut */}
            <Link
              href="/wishlist"
              aria-label={`Saved items (${savedCount})`}
              title="Saved Items"
              className="relative text-white/90 hover:text-limepill transition-colors p-1"
            >
              <Heart className="w-[16.5px] h-[16.5px] stroke-[1.7]" />
              {savedCount > 0 && (
                <span className="absolute -top-0.5 -right-1 min-w-[14px] h-[14px] px-0.5 rounded-full bg-white text-forest text-[9px] font-bold flex items-center justify-center leading-none">
                  {savedCount}
                </span>
              )}
            </Link>

            {/* Track Order shortcut (guest-friendly, no customer login required) */}
            <Link
              href="/track"
              aria-label="Track order"
              title="Track Order"
              className="relative text-white/90 hover:text-limepill transition-colors p-1"
            >
              <Package className="w-[17px] h-[17px] stroke-[1.7]" />
            </Link>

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
              {searchQuery.trim().length >= 1 && (
                <div className="p-2 max-h-80 overflow-y-auto space-y-2">
                  {matchedPages.length === 0 && searchResults.length === 0 ? (
                    <p className="py-6 text-xs text-center text-[#6b6e6a]">
                      No matches found for “{searchQuery.trim()}”
                    </p>
                  ) : (
                    <>
                      {searchResults.length > 0 && (
                        <div>
                          <p className="px-2.5 pt-1 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7c807a]">
                            Products
                          </p>
                          {searchResults.map((p) => (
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
                          ))}
                        </div>
                      )}
                      {matchedPages.length > 0 && (
                        <div className={searchResults.length > 0 ? 'pt-1.5 border-t border-[#ecefe9]' : ''}>
                          <p className="px-2.5 pt-1 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7c807a]">
                            Pages &amp; Sections
                          </p>
                          {matchedPages.map((pg) => (
                            <Link
                              key={pg.href}
                              href={pg.href}
                              onClick={() => {
                                setSearchOpen(false);
                                setSearchQuery('');
                              }}
                              className="flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-sage-wash text-xs font-medium text-[#111311]"
                            >
                              <span>{pg.title}</span>
                              <ArrowRight className="w-3.5 h-3.5 text-[#7c807a]" />
                            </Link>
                          ))}
                        </div>
                      )}
                    </>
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
              <div className="grid grid-cols-2 gap-2">
                <a
                  href="https://wa.me/917448739202?text=Hi%20Icon%20Cases%2C%20I%20need%20help."
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="h-9 rounded-full border border-[#d6ddd4] bg-white text-[12px] font-medium text-forest flex items-center justify-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href="https://www.instagram.com/iconcases.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="h-9 rounded-full border border-[#d6ddd4] bg-white text-[12px] font-medium text-[#111311] flex items-center justify-center gap-1.5"
                >
                  <Instagram className="w-3.5 h-3.5" />
                  <span>Instagram</span>
                </a>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/track"
                  onClick={() => setMobileOpen(false)}
                  className="h-10 rounded-full border border-[#d6ddd4] bg-white text-[13px] font-medium text-[#111311] flex items-center justify-center gap-2"
                >
                  <Package className="w-3.5 h-3.5" />
                  <span>Track Order</span>
                </Link>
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

              {canInstall && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    triggerInstall();
                  }}
                  className="w-full h-10 rounded-full border border-forest/25 bg-limepill/40 text-forest text-[12.5px] font-semibold flex items-center justify-center gap-2 hover:bg-limepill/70 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Install Icon App</span>
                </button>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
