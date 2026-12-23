'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import {
  AlertCircle,
  Bookmark,
  Check,
  ChevronDown,
  ChevronRight,
  Feather,
  FileText,
  Magnet,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Share2,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/format';
import ProductCard from '@/components/ui/ProductCard';
import ProductCommunitySection from '@/components/product/ProductCommunitySection';

const ALL_DEVICE_MODELS = [
  { brand: 'Apple', model: 'iPhone 16 Pro Max' },
  { brand: 'Apple', model: 'iPhone 16 Pro' },
  { brand: 'Apple', model: 'iPhone 16 Plus' },
  { brand: 'Apple', model: 'iPhone 16' },
  { brand: 'Apple', model: 'iPhone 15 Pro Max' },
  { brand: 'Apple', model: 'iPhone 15 Pro' },
  { brand: 'Samsung', model: 'Galaxy S25 Ultra' },
  { brand: 'Samsung', model: 'Galaxy S24 Ultra' },
  { brand: 'Google', model: 'Pixel 9 Pro' },
];

const INFO_TABS = ['Protection', 'Materials', 'How to fit', 'Warranty'];

function getBrandForModel(modelName) {
  if (!modelName) return 'Apple';
  if (modelName.toLowerCase().includes('galaxy')) return 'Samsung';
  if (modelName.toLowerCase().includes('pixel')) return 'Google';
  return 'Apple';
}

function StarRow({ rating = 4.8 }) {
  const full = Math.round(rating);
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`w-3.5 h-3.5 ${
            n <= full ? 'fill-forest stroke-forest' : 'fill-transparent stroke-[#b9c1b8]'
          }`}
        />
      ))}
    </span>
  );
}

export default function ProductDetailClient({
  product,
  related = [],
  initialReviewsData,
  socialMedia = [],
}) {
  const router = useRouter();
  const { addToCart, showToast } = useCart();

  const variants = Array.isArray(product.variants)
    ? product.variants.filter((v) => v && v.image)
    : [];

  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const activeVariant = variants[selectedVariantIdx] || null;

  const isAccessory = product.productType === 'accessory';
  const accessoryOptions =
    isAccessory && Array.isArray(product.compatibility) && product.compatibility.length > 0
      ? product.compatibility
      : [];

  const deviceOptions = (() => {
    if (isAccessory) {
      return (accessoryOptions.length > 0 ? accessoryOptions : ['Standard']).map((m) => ({
        brand: 'Option',
        model: m,
      }));
    }
    const productList = (product.compatibility || []).map((m) => ({
      brand: getBrandForModel(m),
      model: m,
    }));
    const seen = new Set(productList.map((d) => d.model));
    for (const d of ALL_DEVICE_MODELS) {
      if (!seen.has(d.model)) {
        productList.push(d);
        seen.add(d.model);
      }
    }
    return productList;
  })();

  const [activeThumbIdx, setActiveThumbIdx] = useState(0);
  const [selectedDevice, setSelectedDevice] = useState(
    deviceOptions[0] || { brand: 'Apple', model: 'iPhone 16 Pro' }
  );
  const [preferDeviceImage, setPreferDeviceImage] = useState(true);

  const deviceImgMap =
    product.deviceImages && typeof product.deviceImages === 'object'
      ? product.deviceImages
      : {};
  const getPhotoForModelAndVariant = (modelName, variant = activeVariant) => {
    if (!modelName) return '';
    const vImg =
      variant?.deviceImages && typeof variant.deviceImages === 'object'
        ? variant.deviceImages[modelName]
        : '';
    return vImg || deviceImgMap[modelName] || '';
  };
  const activeDeviceImage = getPhotoForModelAndVariant(selectedDevice?.model, activeVariant);

  // Real uploaded gallery images + selected device photo override + zoomed-top 2nd close-up slide
  const realGallery = (() => {
    let rawItems = [];
    if (activeVariant) {
      const list =
        Array.isArray(activeVariant.gallery) && activeVariant.gallery.length > 0
          ? activeVariant.gallery
          : [activeVariant.image];
      rawItems = Array.from(new Set(list.filter(Boolean))).map((src, i) => ({
        src,
        label: `${activeVariant.name} view ${i + 1}`,
        isTopZoom: false,
      }));
    } else {
      const baseList =
        Array.isArray(product.gallery) && product.gallery.length > 0
          ? product.gallery
          : [product.image];
      rawItems = Array.from(new Set(baseList.filter(Boolean))).map((src, i) => ({
        src,
        label: `View ${i + 1}`,
        isTopZoom: false,
      }));
    }
    if (preferDeviceImage && activeDeviceImage) {
      rawItems = [
        {
          src: activeDeviceImage,
          label: `${selectedDevice.model} case`,
          isTopZoom: false,
        },
        ...rawItems.filter((item) => item.src !== activeDeviceImage),
      ];
    }
    if (rawItems.length === 0) return [];
    const first = rawItems[0];
    const zoomedTopSlide = {
      src: first.src,
      label: `${first.label} top detail`,
      isTopZoom: true,
    };
    return [first, zoomedTopSlide, ...rawItems.slice(1)];
  })();
  const [deviceOpen, setDeviceOpen] = useState(false);
  const [deviceSearch, setDeviceSearch] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('Protection');
  const [openAccordion, setOpenAccordion] = useState('delivery');
  const [isFavorite, setIsFavorite] = useState(false);
  const [adding, setAdding] = useState(false);
  const [buyingNow, setBuyingNow] = useState(false);

  // Amazon-style pixel-accurate hover zoom state (desktop mouse devices only)
  const ZOOM_FACTOR = 2.5;
  const LENS_PCT = 100 / ZOOM_FACTOR; // 40% box = exact 1:1 optical match with 2.5x side zoom
  const [isZooming, setIsZooming] = useState(false);
  const [lensBox, setLensBox] = useState({ left: 30, top: 20 });
  const stageRef = useRef(null);

  const handleZoomMove = (e) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;
    const cursorX = ((e.clientX - rect.left) / rect.width) * 100;
    const cursorY = ((e.clientY - rect.top) / rect.height) * 100;
    const left = Math.max(0, Math.min(100 - LENS_PCT, cursorX - LENS_PCT / 2));
    const top = Math.max(0, Math.min(100 - LENS_PCT, cursorY - LENS_PCT / 2));
    setLensBox({ left, top });
  };

  const [pincode, setPincode] = useState('');
  const [deliveryResult, setDeliveryResult] = useState(null);

  const dropdownRef = useRef(null);
  const deviceSearchRef = useRef(null);

  const unitPrice =
    activeVariant && activeVariant.price !== null && activeVariant.price !== undefined
      ? activeVariant.price
      : product.price;
  const effectiveStock =
    activeVariant && activeVariant.countInStock !== undefined
      ? activeVariant.countInStock
      : product.countInStock;
  const reviewCount = initialReviewsData?.total || product.reviewCount || 0;
  const displayRating = initialReviewsData?.average || product.rating || 4.8;

  const filteredDevices = deviceSearch.trim()
    ? deviceOptions.filter((opt) => {
        const q = deviceSearch.trim().toLowerCase();
        return (
          opt.model.toLowerCase().includes(q) ||
          opt.brand.toLowerCase().includes(q)
        );
      })
    : deviceOptions;

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem('covera_favorites') || '[]');
      setIsFavorite(saved.includes(product.slug));
    } catch {
      setIsFavorite(false);
    }
  }, [product.slug]);

  useEffect(() => {
    const onOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDeviceOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  useEffect(() => {
    if (!deviceOpen) setDeviceSearch('');
  }, [deviceOpen]);

  useEffect(() => {
    setActiveThumbIdx(0);
  }, [selectedVariantIdx]);

  const toggleFavorite = () => {
    try {
      const saved = JSON.parse(window.localStorage.getItem('covera_favorites') || '[]');
      let next;
      if (saved.includes(product.slug)) {
        next = saved.filter((s) => s !== product.slug);
        setIsFavorite(false);
        showToast('Removed from saved favorites');
      } else {
        next = [...saved, product.slug];
        setIsFavorite(true);
        showToast('Saved to favorites');
      }
      window.localStorage.setItem('covera_favorites', JSON.stringify(next));
    } catch {
      setIsFavorite((v) => !v);
    }
  };

  const handleShare = async () => {
    try {
      const shareUrl = window.location.href;
      if (navigator.share) {
        await navigator.share({ title: product.name, url: shareUrl });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        showToast('Product link copied');
      }
    } catch {
      // User dismissed share
    }
  };

  const handleAddToCart = async () => {
    setAdding(true);
    await addToCart(product._id, quantity, true, {
      deviceModel: selectedDevice.model,
      colorName: activeVariant?.name || '',
      purchaseOption: 'Case Only',
    });
    setAdding(false);
  };

  const handleBuyNow = async () => {
    setBuyingNow(true);
    const ok = await addToCart(
      product._id,
      quantity,
      false,
      {
        deviceModel: selectedDevice.model,
        colorName: activeVariant?.name || '',
        purchaseOption: 'Case Only',
      },
      true
    );
    setBuyingNow(false);
    if (ok) router.push('/checkout');
  };

  const handleCheckDelivery = (e) => {
    e.preventDefault();
    const cleaned = pincode.trim();
    if (!/^\d{5,6}$/.test(cleaned)) {
      setDeliveryResult({
        valid: false,
        text: 'Enter a valid 6-digit pincode.',
      });
      return;
    }

    const lastDigit = Number(cleaned[cleaned.length - 1]);
    const minDays = 2 + (lastDigit % 2);
    const maxDays = minDays + 2;
    const fmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' });
    const start = new Date();
    start.setDate(start.getDate() + minDays);
    const end = new Date();
    end.setDate(end.getDate() + maxDays);

    setDeliveryResult({
      valid: true,
      text: `Arrives ${fmt.format(start)} – ${fmt.format(end)} to ${cleaned}. Express dispatch available.`,
    });
  };

  const activeThumb = realGallery[activeThumbIdx] || realGallery[0];

  const badgeStyle =
    product.badge === 'Sale'
      ? 'bg-badge-sale text-white'
      : product.badge === 'Best Sellers'
      ? 'bg-badge-best text-white'
      : 'bg-forest text-limepill';

  const accordions = [
    {
      id: 'delivery',
      icon: Truck,
      title: 'Delivery & Dispatch',
      body: 'Orders placed before 3:00 PM IST dispatch same day. Free express shipping across India above ₹1,999 with real-time tracking.',
    },
    {
      id: 'damaged',
      icon: ShieldCheck,
      title: 'Damaged or Wrong Item?',
      body: 'Send us a quick photo within 7 days of delivery and we will ship a complimentary replacement immediately.',
    },
    {
      id: 'returns',
      icon: RotateCcw,
      title: 'Returns & Exchange',
      body: '30-day hassle-free returns and device model exchanges on unused cases in original packaging.',
    },
  ];

  return (
    <div className="bg-white pb-24 lg:pb-0">
      {/* ===== MAIN PRODUCT SHOWCASE ===== */}
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-9 pt-[108px] sm:pt-[118px] lg:pt-[126px] pb-14">
        {/* Clean Breadcrumb */}
        <nav className="flex items-center gap-2 text-[12px] text-[#7c847b] mb-6">
          <Link href="/" className="hover:text-forest transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3 h-3 opacity-55" />
          <Link href={isAccessory ? '/accessories' : '/shop'} className="hover:text-forest transition-colors">
            {isAccessory ? 'Accessories' : 'Shop'}
          </Link>
          <ChevronRight className="w-3 h-3 opacity-55" />
          {!isAccessory && (
            <>
              <Link
                href={`/collections/${product.collectionSlug}`}
                className="hover:text-forest capitalize transition-colors"
              >
                {String(product.collectionSlug || '').replace('-', ' ')}
              </Link>
              <ChevronRight className="w-3 h-3 opacity-55" />
            </>
          )}
          <span className="text-[#1f2620] font-medium truncate">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* LEFT: Clean Studio Gallery matching home #f4f4f4 cards + Amazon-style Hover Zoom */}
          <div className={`lg:col-span-6 lg:sticky lg:top-[100px] ${isZooming ? 'lg:z-30' : 'z-10'}`}>
            <div className="relative">
              <div
                ref={stageRef}
                onMouseEnter={() => setIsZooming(true)}
                onMouseLeave={() => setIsZooming(false)}
                onMouseMove={handleZoomMove}
                className="relative aspect-[1/0.96] max-h-[540px] w-full rounded-[22px] bg-surface-card overflow-hidden flex items-center justify-center p-6 sm:p-10 lg:cursor-crosshair select-none"
              >
                <img
                  key={`${activeThumb?.src}-${activeThumb?.isTopZoom ? 'top' : 'full'}`}
                  src={activeThumb?.src}
                  alt={`${product.name} — ${activeThumb?.label || ''}`}
                  fetchPriority="high"
                  decoding="async"
                  draggable={false}
                  style={
                    activeThumb?.isTopZoom
                      ? { transform: 'scale(1.95)', transformOrigin: '50% 18%' }
                      : undefined
                  }
                  className="w-full h-full object-contain rounded-[12px] pointer-events-none"
                />

                {/* Pixel-accurate Amazon-style Lens Box (40% x 40% = exact 2.5x zoom viewport) */}
                {isZooming && (
                  <div
                    aria-hidden="true"
                    className="hidden lg:block pointer-events-none absolute rounded-xl border border-forest/50 bg-white/20 shadow-[0_0_0_9999px_rgba(255,255,255,0.22)]"
                    style={{
                      width: `${LENS_PCT}%`,
                      height: `${LENS_PCT}%`,
                      left: `${lensBox.left}%`,
                      top: `${lensBox.top}%`,
                    }}
                  />
                )}

                {/* Subtle floating corner spec pill */}
                <span className="hidden sm:inline-flex items-center gap-1.5 absolute bottom-4 left-4 px-3 py-1 rounded-full bg-white/85 backdrop-blur-sm text-[11px] font-medium text-[#2c342d] pointer-events-none">
                  <Magnet className="w-3 h-3 text-forest" />
                  {activeThumb?.isTopZoom
                    ? 'Top Detail'
                    : isAccessory
                      ? product.specLabel || (product.magsafe ? 'MagSafe Ready' : 'Smart Tech')
                      : product.magsafe !== false
                        ? 'MagSafe Compatible'
                        : 'Precision Molded'}
                </span>

                {/* Subtle Hover-to-Zoom hint on desktop */}
                {!isZooming && (
                  <span className="hidden lg:inline-flex items-center gap-1 absolute bottom-4 right-4 px-2.5 py-1 rounded-full bg-white/75 text-[10.5px] font-medium text-[#5c665b] pointer-events-none">
                    Roll over to zoom
                  </span>
                )}
              </div>

              {/* Amazon-Style Side Zoom Window — exact 1:1 optical match with lens box */}
              {isZooming && activeThumb?.src && (
                <div
                  aria-hidden="true"
                  className="hidden lg:block absolute left-[calc(100%+24px)] top-0 w-full aspect-[1/0.96] max-h-[540px] rounded-[22px] bg-surface-card border border-[#dde3db] shadow-[0_24px_60px_rgba(18,49,35,0.16)] overflow-hidden pointer-events-none z-40"
                >
                  <div
                    className="w-full h-full flex items-center justify-center p-6 sm:p-10 will-change-transform"
                    style={{
                      transformOrigin: '0 0',
                      transform: `translate(${-lensBox.left * ZOOM_FACTOR}%, ${-lensBox.top * ZOOM_FACTOR}%) scale(${ZOOM_FACTOR})`,
                    }}
                  >
                    <img
                      src={activeThumb.src}
                      alt=""
                      draggable={false}
                      style={
                        activeThumb.isTopZoom
                          ? { transform: 'scale(1.95)', transformOrigin: '50% 18%' }
                          : undefined
                      }
                      className="w-full h-full object-contain rounded-[12px]"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Smaller, Clean Sub-Image Thumbnails */}
            {realGallery.length > 1 && (
              <div className="mt-3.5 flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
                {realGallery.map((thumb, idx) => {
                  const isActive = idx === activeThumbIdx;
                  return (
                    <button
                      key={`${thumb.src}-${idx}-${thumb.isTopZoom ? 'top' : 'full'}`}
                      type="button"
                      onClick={() => setActiveThumbIdx(idx)}
                      onMouseEnter={() => setActiveThumbIdx(idx)}
                      aria-label={`View ${thumb.label}`}
                      className={`group w-14 h-14 sm:w-[66px] sm:h-[66px] shrink-0 rounded-[12px] overflow-hidden bg-surface-card p-1 border transition-all ${
                        isActive
                          ? 'border-forest ring-1 ring-forest opacity-100'
                          : 'border-transparent hover:border-[#c3cbc0] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <div className="w-full h-full overflow-hidden rounded-[8px]">
                        <img
                          src={thumb.src}
                          alt={thumb.label}
                          loading="lazy"
                          decoding="async"
                          style={
                            thumb.isTopZoom
                              ? { transform: 'scale(2.0)', transformOrigin: '50% 18%' }
                              : undefined
                          }
                          className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT: Signature Icon Editorial Purchase Column */}
          <div className="lg:col-span-6 lg:max-w-[540px] w-full">
            {/* Eyebrow & Single Badge */}
            <div className="flex items-center gap-2.5 mb-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-forest">
                {product.category}
              </span>
              {product.badge && (
                <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-medium ${badgeStyle}`}>
                  {product.badge}
                </span>
              )}
            </div>

            {/* Instrument Serif Title */}
            <h1 className="font-serif text-[40px] sm:text-[50px] lg:text-[56px] leading-[1.0] tracking-[-0.02em] text-[#111311]">
              {product.name}
            </h1>

            {/* Rating + Slim Profile */}
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-[#6b6e6a]">
              <a
                href="#reviews"
                className="inline-flex items-center gap-1.5 hover:text-forest transition-colors"
              >
                <StarRow rating={displayRating} />
                <span className="font-semibold text-[#111311]">
                  {Number(displayRating).toFixed(1)}
                </span>
                <span>({reviewCount})</span>
              </a>
              <span className="text-[#d2d5d0]">·</span>
              <span>{product.thickness || '1.6 mm slim profile'}</span>
            </div>

            {/* Price */}
            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <span className="text-[32px] font-semibold tracking-[-0.02em] text-[#111311]">
                {formatPrice(unitPrice)}
              </span>
              {product.compareAtPrice && (
                <span className="text-lg text-[#90948e] line-through">
                  {formatPrice(product.compareAtPrice)}
                </span>
              )}
              <span className="text-xs text-[#6d756c]">
                Inclusive of all taxes
              </span>
            </div>

            {/* Short editorial summary */}
            <p className="mt-4 text-[14px] leading-relaxed text-[#4f544e]">
              {product.shortDescription || product.description}
            </p>

            <div className="my-6 border-t border-[#eaede8]" />

            {/* Device Picker (cases) OR Size/Edition chips (accessories) & Color Swatches */}
            <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-6">
              {isAccessory ? (
                accessoryOptions.length > 0 && (
                  <div className="w-full sm:w-auto sm:min-w-[220px] shrink-0">
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5e655d] mb-2">
                      Select Option / Size
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {accessoryOptions.map((opt) => {
                        const active = selectedDevice.model === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setSelectedDevice({ brand: 'Option', model: opt });
                              setPreferDeviceImage(Boolean(getPhotoForModelAndVariant(opt, activeVariant)));
                              setActiveThumbIdx(0);
                            }}
                            className={`px-4 h-10 rounded-full text-xs font-medium border transition-colors ${
                              active
                                ? 'bg-forest text-white border-forest'
                                : 'bg-white text-[#1e261f] border-[#d0d6ce] hover:border-forest'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )
              ) : (
              <div className="w-full sm:w-[295px] shrink-0" ref={dropdownRef}>
                <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5e655d] mb-2">
                  Choose Device
                </label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setDeviceOpen((o) => !o)}
                    aria-expanded={deviceOpen}
                    className="w-full h-12 pl-2 pr-4 rounded-full border border-[#d0d6ce] hover:border-forest bg-white flex items-center justify-between gap-2.5 text-[13.5px] transition-colors"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-full bg-surface-card border border-[#e3e7e0] overflow-hidden shrink-0 flex items-center justify-center p-0.5">
                        <img
                          src={activeDeviceImage || activeVariant?.image || product.image}
                          alt={`${selectedDevice.model} ${activeVariant?.name || ''}`}
                          className="w-full h-full object-contain"
                        />
                      </span>
                      <span className="text-[#727a71] font-normal shrink-0 text-[12.5px]">
                        {selectedDevice.brand}
                      </span>
                      <span className="h-3.5 w-px bg-[#d8ddd6] shrink-0" />
                      <span className="font-medium text-[#111311] truncate">
                        {selectedDevice.model}
                      </span>
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#5f685e] transition-transform duration-200 shrink-0 ${
                        deviceOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {deviceOpen && (
                    <div className="absolute z-30 mt-2 w-full rounded-[16px] border border-[#d6ddd4] bg-white shadow-nav overflow-hidden animate-fade-up">
                      <div className="p-2 border-b border-[#ecefe9] bg-[#f8faf7]">
                        <div className="relative">
                          <Search className="w-3.5 h-3.5 text-[#7c847b] absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            ref={deviceSearchRef}
                            type="text"
                            value={deviceSearch}
                            onChange={(e) => setDeviceSearch(e.target.value)}
                            placeholder="Search model..."
                            className="w-full pl-8 pr-3 py-1.5 rounded-full border border-[#dce2da] bg-white text-xs focus:outline-none focus:border-forest"
                          />
                        </div>
                      </div>
                      <div className="max-h-60 overflow-y-auto py-1">
                        {filteredDevices.length === 0 ? (
                          <p className="px-4 py-3 text-xs text-[#7c847b] text-center">
                            No matching model
                          </p>
                        ) : (
                          filteredDevices.map((opt) => {
                            const isSel = opt.model === selectedDevice.model;
                            const optImg =
                              getPhotoForModelAndVariant(opt.model, activeVariant) ||
                              activeVariant?.image ||
                              product.image;
                            return (
                              <button
                                key={opt.model}
                                type="button"
                                onClick={() => {
                                  setSelectedDevice(opt);
                                  setPreferDeviceImage(Boolean(getPhotoForModelAndVariant(opt.model, activeVariant)));
                                  setActiveThumbIdx(0);
                                  setDeviceOpen(false);
                                }}
                                className={`w-full px-3 py-2 text-left text-[13px] flex items-center justify-between gap-2 transition-colors ${
                                  isSel
                                    ? 'bg-sage-wash text-forest font-medium'
                                    : 'text-[#222722] hover:bg-[#f6f8f5]'
                                }`}
                              >
                                <span className="flex items-center gap-2.5 min-w-0">
                                  <span className="w-8 h-8 rounded-lg bg-surface-card border border-[#e3e7e0] overflow-hidden shrink-0 flex items-center justify-center p-0.5">
                                    <img
                                      src={optImg}
                                      alt={opt.model}
                                      loading="lazy"
                                      className="w-full h-full object-contain"
                                    />
                                  </span>
                                  <span className="flex flex-col min-w-0 leading-tight">
                                    <span className="truncate font-medium">{opt.model}</span>
                                    <span className="text-[10.5px] text-[#767f75]">
                                      {opt.brand} · Precision fit
                                    </span>
                                  </span>
                                </span>
                                {isSel && <Check className="w-3.5 h-3.5 text-forest shrink-0" />}
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              )}

              {variants.length > 0 && (
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5e655d] mb-2">
                    Color:{' '}
                    <span className="text-[#111311] normal-case capitalize">
                      {activeVariant?.name}
                    </span>
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5 h-11">
                    {variants.map((v, i) => {
                      const active = i === selectedVariantIdx;
                      return (
                        <button
                          key={v.name}
                          type="button"
                          onClick={() => {
                            setSelectedVariantIdx(i);
                            setPreferDeviceImage(Boolean(getPhotoForModelAndVariant(selectedDevice?.model, v)));
                            setActiveThumbIdx(0);
                          }}
                          title={v.name}
                          aria-label={`Select color ${v.name}`}
                          className={`w-8 h-8 rounded-full p-0.5 border transition-all ${
                            active
                              ? 'border-forest ring-1 ring-forest scale-105'
                              : 'border-[#cbd3c9] hover:border-forest/60'
                          }`}
                        >
                          <span
                            className="block w-full h-full rounded-full border border-black/10"
                            style={{ backgroundColor: v.colorHex || '#123123' }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Signature Icon Pill Action Stack */}
            <div className="mt-6 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <div className="inline-flex items-center justify-between rounded-full border border-[#d0d6ce] bg-white h-12 w-[112px] px-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="w-8 h-8 rounded-full hover:bg-surface-card flex items-center justify-center transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-[14px] font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    aria-label="Increase quantity"
                    className="w-8 h-8 rounded-full hover:bg-surface-card flex items-center justify-center transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Forest Pill + Lime Arrow Chip matching Hero CTA */}
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={adding || buyingNow}
                  className="group flex-1 h-12 pl-6 pr-2 rounded-full bg-forest hover:bg-forest-light text-white text-[13.5px] font-medium inline-flex items-center justify-between transition-all disabled:opacity-60"
                >
                  <span className="truncate">
                    {adding ? 'Adding to bag...' : `Add to Cart · ${formatPrice(unitPrice * quantity)}`}
                  </span>
                  <span className="w-8 h-8 rounded-full bg-limepill text-forest flex items-center justify-center shrink-0 transition-transform group-hover:translate-x-0.5">
                    <ChevronRight className="w-4 h-4 stroke-[2.5]" />
                  </span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={adding || buyingNow}
                className="w-full h-11 rounded-full border border-[#1a241d] hover:bg-surface-soft text-[#111311] text-[13.5px] font-medium transition-colors disabled:opacity-60"
              >
                {buyingNow ? 'Preparing checkout...' : 'Buy it now'}
              </button>

              <div className="flex items-center justify-between pt-1.5 px-1 text-[12px] text-[#5e675d]">
                <div className="flex items-center gap-5">
                  <button
                    type="button"
                    onClick={toggleFavorite}
                    className="inline-flex items-center gap-1.5 hover:text-forest transition-colors"
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 ${isFavorite ? 'fill-forest stroke-forest text-forest' : ''}`}
                    />
                    <span>{isFavorite ? 'Saved' : 'Save'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex items-center gap-1.5 hover:text-forest transition-colors"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </button>
                </div>
                <span className="text-[11.5px]">
                  <strong className="text-forest font-semibold">{effectiveStock}</strong> ready to ship
                </span>
              </div>
            </div>

            {/* Delivery Pincode Check */}
            <div className="mt-6 pt-5 border-t border-[#eaede8]">
              <form onSubmit={handleCheckDelivery} className="flex gap-2">
                <div className="relative flex-1 min-w-0">
                  <MapPin className="w-4 h-4 text-[#7c847b] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => {
                      setPincode(e.target.value.replace(/\D/g, ''));
                      if (deliveryResult && !deliveryResult.valid) setDeliveryResult(null);
                    }}
                    placeholder="Check delivery pincode (6 digits)"
                    className={`w-full h-10 pl-10 pr-3 rounded-full border text-[12.5px] focus:outline-none ${
                      deliveryResult && !deliveryResult.valid
                        ? 'border-[#b94a3e] focus:border-[#b94a3e]'
                        : 'border-[#d6ddd4] focus:border-forest'
                    }`}
                  />
                </div>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-full bg-surface-card hover:bg-forest hover:text-white text-[#111311] text-[12.5px] font-medium transition-colors shrink-0"
                >
                  Check
                </button>
              </form>
              {deliveryResult && (
                <p
                  role={deliveryResult.valid ? 'status' : 'alert'}
                  className={`mt-2 text-[12px] pl-1 flex items-center gap-1.5 font-medium ${
                    deliveryResult.valid ? 'text-[#236b3e]' : 'text-[#b94a3e]'
                  }`}
                >
                  {!deliveryResult.valid && <AlertCircle className="w-3.5 h-3.5 shrink-0" />}
                  <span>{deliveryResult.text}</span>
                </p>
              )}
              <p className="mt-2 pl-1 text-[11.5px] text-[#287043] font-medium flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 shrink-0" />
                <span>Same Day Dispatch · Free Shipping Over ₹1,999</span>
              </p>
            </div>

            {/* Clean Underline Info Tabs */}
            <div className="mt-7">
              <div className="flex items-center gap-6 overflow-x-auto no-scrollbar border-b border-[#e8ece6]">
                {INFO_TABS.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`pb-2.5 text-[12.5px] whitespace-nowrap border-b-2 -mb-[1px] transition-colors ${
                      activeTab === tab
                        ? 'border-forest text-forest font-semibold'
                        : 'border-transparent text-[#858d84] hover:text-forest'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <div className="pt-4 text-[13px] leading-relaxed text-[#4f574e] space-y-2 min-h-[84px]">
                {activeTab === 'Protection' && (
                  <>
                    <p>{product.description}</p>
                    <ul className="space-y-1.5 pt-1">
                      {(product.benefits || []).slice(0, 3).map((b) => (
                        <li key={b} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-forest shrink-0 mt-1" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {activeTab === 'Materials' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {(product.materials || []).map((mat) => (
                      <div key={mat.name} className="rounded-[12px] bg-surface-soft p-3">
                        <p className="text-[10px] uppercase tracking-[0.08em] text-[#6d7a6c]">
                          {mat.name}
                        </p>
                        <p className="text-[13px] font-medium text-[#111311] mt-0.5">
                          {mat.value}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
                {activeTab === 'How to fit' && (
                  <p>
                    Wipe your phone back glass with a microfiber cloth, align the camera corner first, then press both lower corners until the chassis snaps snugly into place.
                  </p>
                )}
                {activeTab === 'Warranty' && (
                  <p>
                    Backed by a 2-year Icon craftsmanship warranty covering structural cracking, peeling finishes, or magnet misalignment.
                  </p>
                )}
              </div>
            </div>

            {/* Minimal Policy Accordions */}
            <div className="mt-5 border-t border-[#e8ece6] divide-y divide-[#e8ece6]">
              {accordions.map((item) => {
                const Icon = item.icon;
                const isOpen = openAccordion === item.id;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      onClick={() => setOpenAccordion(isOpen ? null : item.id)}
                      className="w-full py-3.5 flex items-center justify-between gap-4 text-left group"
                    >
                      <span className="flex items-center gap-3 text-[13px] font-medium text-[#161b17] group-hover:text-forest transition-colors">
                        <Icon className="w-4 h-4 text-[#586258] stroke-[1.7] shrink-0" />
                        <span>{item.title}</span>
                      </span>
                      {isOpen ? (
                        <Minus className="w-3.5 h-3.5 text-[#586258]" />
                      ) : (
                        <Plus className="w-3.5 h-3.5 text-[#586258]" />
                      )}
                    </button>
                    {isOpen && (
                      <p className="pb-4 pl-7 pr-4 text-[12.5px] leading-relaxed text-[#5c655c]">
                        {item.body}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ===== CUSTOMER REVIEWS & SOCIAL MEDIA (PHOTOS + VIDEOS) ===== */}
      <ProductCommunitySection
        product={product}
        initialReviewsData={initialReviewsData}
        socialMedia={socialMedia}
      />

      {/* ===== RELATED CASES (RIGHT ABOVE FOOTER) ===== */}
      {related.length > 0 && (
        <section className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-9 py-14 md:py-20 border-t border-[#eaede8]">
          <div className="flex items-end justify-between gap-4 mb-7 sm:mb-8">
            <h2 className="font-serif text-[34px] sm:text-[44px] leading-none text-[#111311]">
              You might also like
            </h2>
            <Link
              href="/shop"
              className="text-xs font-medium text-forest hover:underline whitespace-nowrap"
            >
              View all cases →
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Sticky Mobile Bottom Purchase Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#e0e5de] px-4 pt-2.5 pb-safe shadow-[0_-8px_24px_-12px_rgba(18,49,35,0.16)]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-surface-card border border-[#e3e7e0] overflow-hidden shrink-0 flex items-center justify-center p-0.5">
              <img
                src={(preferDeviceImage && activeDeviceImage) || activeVariant?.image || product.image}
                alt={product.name}
                className="w-full h-full object-contain"
              />
            </span>
            <div className="min-w-0">
              <p className="text-[10.5px] text-[#6d756c] truncate">
                {selectedDevice.model}
                {activeVariant ? ` · ${activeVariant.name}` : ''}
              </p>
              <p className="text-[15.5px] font-semibold text-[#111311] leading-tight">
                {formatPrice(unitPrice * quantity)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={adding || buyingNow}
            className="h-11 px-6 rounded-full bg-forest hover:bg-forest-light text-white text-[13px] font-medium whitespace-nowrap disabled:opacity-60 shrink-0"
          >
            {adding ? 'Adding...' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
}
