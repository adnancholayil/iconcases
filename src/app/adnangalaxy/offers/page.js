'use client';

import { useEffect, useState, useRef } from 'react';
import {
  Plus,
  Trash2,
  X,
  Megaphone,
  Sparkles,
  Upload,
  Loader2,
  Eye,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import CustomSelect from '@/components/ui/CustomSelect';
import PromoPopupModal from '@/components/ui/PromoPopupModal';
import { adminFetch, uploadAdminImage } from '@/lib/adminApi';

const EMPTY_OFFER = {
  code: '',
  title: '',
  description: '',
  discountType: 'percent',
  discountValue: 15,
  minOrderAmount: 0,
  isActive: true,
};

const DEFAULT_SLIDES = [
  {
    id: 'popup-cases',
    eyebrow: 'FLAGSHIP CASES',
    title: 'Atelier Series — Everyday Carry',
    subtitle:
      'Hand-finished Italian leather and N52 MagSafe protection engineered for flagship devices.',
    image: '/uploads/f8f97e0a.webp',
    ctaLabel: 'Explore Cases',
    ctaHref: '/shop',
    isActive: true,
    order: 1,
  },
  {
    id: 'popup-accessories',
    eyebrow: 'SMART ACCESSORIES',
    title: 'Watches, Rings & Studio Audio',
    subtitle:
      'Icon Chrono S1, titanium smart rings, ANC earbuds, and slim MagSafe power built for daily carry.',
    image: '/uploads/38734de8.webp',
    ctaLabel: 'Shop Accessories',
    ctaHref: '/accessories',
    isActive: true,
    order: 2,
  },
  {
    id: 'popup-armor',
    eyebrow: 'SIGNATURE SERIES',
    title: '600D Aramid & Everyday Armor',
    subtitle:
      '0.95 mm aerospace weave paired with precision camera protection and clean magnetic lock.',
    image: '/uploads/113d0fd8.webp',
    ctaLabel: 'View Armor Series',
    ctaHref: '/collections/armor',
    isActive: true,
    order: 3,
  },
];

const QUICK_LINKS = [
  { label: 'All Cases', href: '/shop' },
  { label: 'Accessories', href: '/accessories' },
  { label: 'Armor', href: '/collections/armor' },
  { label: 'Leather', href: '/collections/leather' },
  { label: 'MagSafe', href: '/collections/magsafe' },
];

const EMPTY_POPUP = {
  enabled: true,
  delaySeconds: 2,
  frequency: 'session',
  slides: DEFAULT_SLIDES,
};

export default function AdminOffersPage() {
  const [offers, setOffers] = useState([]);
  const [settings, setSettings] = useState({
    announcementEnabled: false,
    announcementText: '',
  });
  const [popup, setPopup] = useState(EMPTY_POPUP);
  const [selectedSlideIdx, setSelectedSlideIdx] = useState(0);
  const [savingPopup, setSavingPopup] = useState(false);
  const [uploadingPopupImg, setUploadingPopupImg] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const popupImgRef = useRef(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_OFFER);
  const [notice, setNotice] = useState({ type: 'ok', text: '' });
  const [savingBanner, setSavingBanner] = useState(false);

  const flash = (text, type = 'ok') => {
    setNotice({ type, text });
  };

  const loadAll = async () => {
    const [oRes, sRes] = await Promise.all([
      adminFetch('/offers'),
      adminFetch('/settings'),
    ]);
    setOffers(oRes.data || []);
    setSettings({
      announcementEnabled: Boolean(sRes.data?.announcementEnabled),
      announcementText: sRes.data?.announcementText || '',
    });
    if (sRes.data?.promoPopup) {
      const incoming = sRes.data.promoPopup;
      const slides =
        Array.isArray(incoming.slides) && incoming.slides.length > 0
          ? incoming.slides
          : DEFAULT_SLIDES;
      setPopup({
        enabled: Boolean(incoming.enabled),
        delaySeconds:
          typeof incoming.delaySeconds === 'number' ? incoming.delaySeconds : 2,
        frequency: incoming.frequency === 'always' ? 'always' : 'session',
        slides,
      });
      setSelectedSlideIdx((prev) => Math.min(prev, slides.length - 1));
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const slides = popup.slides || DEFAULT_SLIDES;
  const safeIdx = Math.min(selectedSlideIdx, Math.max(0, slides.length - 1));
  const currentSlide = slides[safeIdx] || slides[0];
  const activeCount = slides.filter((s) => s.isActive !== false).length;

  const updateCurrentSlide = (patch) => {
    setPopup((prev) => {
      const list = [...(prev.slides || [])];
      if (!list[safeIdx]) return prev;
      list[safeIdx] = { ...list[safeIdx], ...patch };
      return { ...prev, slides: list };
    });
  };

  const handleAddSlide = () => {
    if (slides.length >= 5) {
      flash('Maximum 5 ad slides allowed in the popup.', 'err');
      return;
    }
    const newSlide = {
      id: `popup-${Date.now()}`,
      eyebrow: 'NEW FEATURE',
      title: 'Featured Drop',
      subtitle: 'Highlight a new case line, accessory, or limited release.',
      image: '/uploads/f8f97e0a.webp',
      ctaLabel: 'Explore Now',
      ctaHref: '/shop',
      isActive: true,
      order: slides.length + 1,
    };
    const next = [...slides, newSlide];
    setPopup((prev) => ({ ...prev, slides: next }));
    setSelectedSlideIdx(next.length - 1);
  };

  const handleRemoveSlide = (idx) => {
    if (slides.length <= 1) {
      flash('Keep at least 1 ad slide (or turn the popup OFF).', 'err');
      return;
    }
    const next = slides
      .filter((_, i) => i !== idx)
      .map((s, i) => ({ ...s, order: i + 1 }));
    setPopup((prev) => ({ ...prev, slides: next }));
    setSelectedSlideIdx(Math.max(0, idx - 1));
  };

  const handleMoveSlide = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= slides.length) return;
    const next = [...slides];
    const tmp = next[idx];
    next[idx] = next[target];
    next[target] = tmp;
    const reordered = next.map((s, i) => ({ ...s, order: i + 1 }));
    setPopup((prev) => ({ ...prev, slides: reordered }));
    setSelectedSlideIdx(target);
  };

  const handleSaveBanner = async (e) => {
    e.preventDefault();
    setSavingBanner(true);
    try {
      await adminFetch('/settings', { method: 'PATCH', body: settings });
      flash('Storefront announcement banner updated live.');
    } catch (err) {
      flash(err.message || 'Could not update banner.', 'err');
    } finally {
      setSavingBanner(false);
    }
  };

  const handleTogglePopup = async () => {
    const nextEnabled = !popup.enabled;
    const next = { ...popup, enabled: nextEnabled };
    setPopup(next);
    setSavingPopup(true);
    try {
      await adminFetch('/settings', {
        method: 'PATCH',
        body: { promoPopup: next },
      });
      flash(
        nextEnabled
          ? `Welcome Ad Popup turned ON (${activeCount} active ${activeCount === 1 ? 'ad' : 'ads'}) — opens after ${next.delaySeconds}s.`
          : 'Welcome Ad Popup turned OFF.'
      );
    } catch (err) {
      setPopup(popup);
      flash(err.message || 'Could not update popup state.', 'err');
    } finally {
      setSavingPopup(false);
    }
  };

  const handleUploadPopupImage = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingPopupImg(true);
    try {
      const url = await uploadAdminImage(file);
      updateCurrentSlide({ image: url });
      flash(`Ad ${safeIdx + 1} image uploaded. Click "Save All Ads" to publish.`);
    } catch (err) {
      flash(err.message || 'Image upload failed.', 'err');
    } finally {
      setUploadingPopupImg(false);
    }
  };

  const handleSavePopup = async (e) => {
    e.preventDefault();
    setSavingPopup(true);
    try {
      const res = await adminFetch('/settings', {
        method: 'PATCH',
        body: { promoPopup: popup },
      });
      if (res.data?.promoPopup) {
        const incoming = res.data.promoPopup;
        setPopup({
          enabled: Boolean(incoming.enabled),
          delaySeconds:
            typeof incoming.delaySeconds === 'number' ? incoming.delaySeconds : 2,
          frequency: incoming.frequency === 'always' ? 'always' : 'session',
          slides:
            Array.isArray(incoming.slides) && incoming.slides.length > 0
              ? incoming.slides
              : popup.slides,
        });
      }
      const liveCount = slides.filter((s) => s.isActive !== false).length;
      flash(
        popup.enabled
          ? `Saved ${slides.length} popup ads (${liveCount} active) — live on storefront!`
          : 'Popup ads saved (currently OFF).'
      );
    } catch (err) {
      flash(err.message || 'Could not save ad popup.', 'err');
    } finally {
      setSavingPopup(false);
    }
  };

  const handleCreateOffer = async (e) => {
    e.preventDefault();
    try {
      await adminFetch('/offers', { method: 'POST', body: form });
      setModalOpen(false);
      setForm(EMPTY_OFFER);
      flash('Promo offer created and active in checkout.');
      await loadAll();
    } catch (err) {
      flash(err.message || 'Could not create promo code.', 'err');
    }
  };

  const toggleOffer = async (offer) => {
    await adminFetch(`/offers/${offer._id}`, {
      method: 'PATCH',
      body: { isActive: !offer.isActive },
    });
    await loadAll();
  };

  const deleteOffer = async (offer) => {
    if (!window.confirm(`Delete promo code "${offer.code}"?`)) return;
    await adminFetch(`/offers/${offer._id}`, { method: 'DELETE' });
    flash(`Deleted code ${offer.code}.`);
    await loadAll();
  };

  return (
    <AdminShell
      title="Offers & Promo Codes"
      subtitle="Manage live MongoDB checkout promo codes, welcome ad popup slides, and the top storefront banner"
      actions={
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#123123] hover:bg-[#1b4733] text-white text-xs font-medium"
        >
          <Plus className="w-3.5 h-3.5" />
          New Promo Code
        </button>
      }
    >
      {notice.text && (
        <div
          role={notice.type === 'err' ? 'alert' : 'status'}
          className={`mb-4 px-4 py-2.5 rounded-xl text-xs font-medium ${
            notice.type === 'err'
              ? 'bg-[#b94a3e]/10 border border-[#b94a3e]/25 text-[#9c372d]'
              : 'bg-[#e7f991]/60 text-[#123123]'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Storefront Top Announcement Banner Control */}
      <form
        onSubmit={handleSaveBanner}
        className="bg-white rounded-2xl border border-[#e3e8e1] p-6 mb-6 space-y-4"
      >
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#eef2ec] text-[#123123] flex items-center justify-center">
              <Megaphone className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-serif text-[22px] leading-none">Top Offer Banner</h2>
              <p className="text-[11.5px] text-[#6d766c] mt-0.5">
                Displays a slim promotional strip above the storefront navbar
              </p>
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={settings.announcementEnabled}
              onChange={(e) =>
                setSettings({ ...settings, announcementEnabled: e.target.checked })
              }
              className="accent-[#123123] w-4 h-4"
            />
            Show on storefront
          </label>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            value={settings.announcementText}
            onChange={(e) =>
              setSettings({ ...settings, announcementText: e.target.value })
            }
            placeholder="Complimentary express shipping across India on orders above ₹1,999."
            className="flex-1 px-4 py-2.5 rounded-xl border border-[#d6ddd4] text-sm focus:outline-none focus:border-[#123123]"
          />
          <button
            type="submit"
            disabled={savingBanner}
            className="px-5 py-2.5 rounded-xl bg-[#123123] text-white text-xs font-medium shrink-0 disabled:opacity-60"
          >
            {savingBanner ? 'Saving...' : 'Save Banner'}
          </button>
        </div>
      </form>

      {/* Welcome Ad Popup Modal — Multi-Slide Carousel (Cases, Accessories & More) */}
      <form
        onSubmit={handleSavePopup}
        className="bg-white rounded-2xl border border-[#e3e8e1] p-5 sm:p-6 mb-6 space-y-5"
      >
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#eef2ec] text-[#123123] flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-serif text-[22px] leading-none">
                Welcome Ad Popup ({activeCount}/{slides.length} Live)
              </h2>
              <p className="text-[11.5px] text-[#6d766c] mt-0.5">
                Auto-sliding promo modal featuring cases, accessories &amp; more — opens {popup.delaySeconds}s after site load
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#d6ddd4] hover:border-[#123123] text-xs font-medium text-[#123123]"
            >
              <Eye className="w-3.5 h-3.5" />
              Preview
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={popup.enabled}
              disabled={savingPopup}
              onClick={handleTogglePopup}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors disabled:opacity-60 ${
                popup.enabled
                  ? 'bg-[#123123] text-[#e7f991]'
                  : 'bg-[#eef1ec] text-[#6b736a]'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  popup.enabled ? 'bg-[#e7f991]' : 'bg-[#9aa399]'
                }`}
              />
              {popup.enabled ? 'ON (Live)' : 'OFF'}
            </button>
          </div>
        </div>

        {/* Slide Tabs Bar */}
        <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-[#eef1ec]">
          {slides.map((s, idx) => {
            const isSelected = idx === safeIdx;
            const live = s.isActive !== false;
            return (
              <button
                key={s.id || idx}
                type="button"
                onClick={() => setSelectedSlideIdx(idx)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-medium border transition-colors ${
                  isSelected
                    ? 'bg-[#123123] text-white border-[#123123]'
                    : 'bg-[#f7f9f6] text-[#354035] border-[#dde3db] hover:border-[#123123]'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    live ? (isSelected ? 'bg-[#e7f991]' : 'bg-[#2a6f44]') : 'bg-[#a0a89f]'
                  }`}
                />
                <span>
                  Ad {idx + 1}
                  {s.eyebrow ? ` · ${s.eyebrow.split(' ')[0]}` : ''}
                </span>
              </button>
            );
          })}

          {slides.length < 5 && (
            <button
              type="button"
              onClick={handleAddSlide}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-full border border-dashed border-[#b8c4b6] hover:border-[#123123] text-xs font-medium text-[#123123]"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Ad
            </button>
          )}
        </div>

        {/* Selected Slide Editor */}
        {currentSlide && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Image Preview + Upload */}
            <div className="lg:col-span-4 space-y-2.5">
              <div className="relative aspect-[4/3] rounded-xl overflow-hidden border border-[#e0e6dd] bg-[#f4f6f3]">
                <img
                  src={currentSlide.image || '/uploads/f8f97e0a.webp'}
                  alt={`Ad ${safeIdx + 1} preview`}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/55 text-white text-[10px] font-semibold">
                  Ad {safeIdx + 1} of {slides.length}
                </span>
              </div>
              <input
                ref={popupImgRef}
                type="file"
                accept="image/*"
                onChange={handleUploadPopupImage}
                className="hidden"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={uploadingPopupImg}
                  onClick={() => popupImgRef.current?.click()}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 h-9 rounded-lg border border-[#d6ddd4] hover:border-[#123123] text-[11.5px] font-medium text-[#123123] shrink-0"
                >
                  {uploadingPopupImg ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  Upload
                </button>
                <input
                  value={currentSlide.image}
                  onChange={(e) => updateCurrentSlide({ image: e.target.value })}
                  placeholder="/uploads/..."
                  className="flex-1 min-w-0 h-9 px-3 rounded-lg border border-[#d6ddd4] text-[11.5px] focus:outline-none focus:border-[#123123]"
                />
              </div>

              {/* Per-slide Controls: Active, Reorder, Remove */}
              <div className="flex items-center justify-between gap-2 pt-1">
                <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2c342c] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={currentSlide.isActive !== false}
                    onChange={(e) => updateCurrentSlide({ isActive: e.target.checked })}
                    className="accent-[#123123] w-3.5 h-3.5"
                  />
                  Show this ad
                </label>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleMoveSlide(safeIdx, -1)}
                    disabled={safeIdx === 0}
                    title="Move earlier"
                    className="w-7 h-7 rounded-lg border border-[#d6ddd4] flex items-center justify-center hover:border-[#123123] disabled:opacity-35"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveSlide(safeIdx, 1)}
                    disabled={safeIdx === slides.length - 1}
                    title="Move later"
                    className="w-7 h-7 rounded-lg border border-[#d6ddd4] flex items-center justify-center hover:border-[#123123] disabled:opacity-35"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  {slides.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSlide(safeIdx)}
                      title="Delete this ad"
                      className="w-7 h-7 rounded-lg border border-[#e7d4d2] text-[#b94a3e] hover:bg-[#b94a3e]/10 flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Copy + Link Fields */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] font-medium text-[#525b51] mb-1">
                  Eyebrow Tag
                </label>
                <input
                  value={currentSlide.eyebrow}
                  onChange={(e) => updateCurrentSlide({ eyebrow: e.target.value })}
                  placeholder="FLAGSHIP CASES"
                  className="w-full h-10 px-3.5 rounded-xl border border-[#d6ddd4] text-xs focus:outline-none focus:border-[#123123]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#525b51] mb-1">
                  Headline *
                </label>
                <input
                  required
                  value={currentSlide.title}
                  onChange={(e) => updateCurrentSlide({ title: e.target.value })}
                  placeholder="Atelier Series — Everyday Carry"
                  className="w-full h-10 px-3.5 rounded-xl border border-[#d6ddd4] text-xs focus:outline-none focus:border-[#123123]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-medium text-[#525b51] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={currentSlide.subtitle}
                  onChange={(e) => updateCurrentSlide({ subtitle: e.target.value })}
                  placeholder="Write your promotion, product highlight, or launch message..."
                  className="w-full p-3.5 rounded-xl border border-[#d6ddd4] text-xs focus:outline-none focus:border-[#123123]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#525b51] mb-1">
                  Button Text
                </label>
                <input
                  value={currentSlide.ctaLabel}
                  onChange={(e) => updateCurrentSlide({ ctaLabel: e.target.value })}
                  placeholder="Explore Cases"
                  className="w-full h-10 px-3.5 rounded-xl border border-[#d6ddd4] text-xs focus:outline-none focus:border-[#123123]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#525b51] mb-1">
                  Button Link
                </label>
                <input
                  value={currentSlide.ctaHref}
                  onChange={(e) => updateCurrentSlide({ ctaHref: e.target.value })}
                  placeholder="/shop or /accessories"
                  className="w-full h-10 px-3.5 rounded-xl border border-[#d6ddd4] text-xs focus:outline-none focus:border-[#123123]"
                />
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {QUICK_LINKS.map((ql) => (
                    <button
                      key={ql.href}
                      type="button"
                      onClick={() => updateCurrentSlide({ ctaHref: ql.href })}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-medium border transition-colors ${
                        currentSlide.ctaHref === ql.href
                          ? 'bg-[#123123] text-white border-[#123123]'
                          : 'bg-[#f5f7f4] text-[#4c554b] border-[#dfe5dd] hover:border-[#123123]'
                      }`}
                    >
                      {ql.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Global Timing & Save Row */}
        <div className="pt-4 border-t border-[#eef1ec] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="grid grid-cols-2 gap-3 w-full sm:w-auto">
            <div>
              <label className="block text-[11px] font-medium text-[#525b51] mb-1">
                Open Delay (sec)
              </label>
              <input
                type="number"
                min={0}
                max={30}
                value={popup.delaySeconds}
                onChange={(e) =>
                  setPopup({ ...popup, delaySeconds: Number(e.target.value) })
                }
                className="w-full sm:w-28 h-10 px-3.5 rounded-xl border border-[#d6ddd4] text-xs focus:outline-none focus:border-[#123123]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#525b51] mb-1">
                Frequency
              </label>
              <CustomSelect
                variant="field"
                value={popup.frequency}
                onChange={(val) => setPopup({ ...popup, frequency: val })}
                options={[
                  { value: 'session', label: 'Once per session' },
                  { value: 'always', label: 'Every page open' },
                ]}
                ariaLabel="Popup display frequency"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingPopup}
            className="w-full sm:w-auto px-6 h-10 rounded-xl bg-[#123123] hover:bg-[#1b4733] text-white text-xs font-medium disabled:opacity-60"
          >
            {savingPopup ? 'Saving...' : 'Save All Ads'}
          </button>
        </div>
      </form>

      {/* Promo Codes Table */}
      <div className="bg-white rounded-2xl border border-[#e3e8e1] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f7f9f6] text-[#6a7369] uppercase tracking-wider text-[10.5px]">
              <tr>
                <th className="px-5 py-3">Code</th>
                <th className="px-5 py-3">Title</th>
                <th className="px-5 py-3">Discount</th>
                <th className="px-5 py-3">Min Order</th>
                <th className="px-5 py-3">Used</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef1ec]">
              {offers.map((offer) => (
                <tr key={offer._id} className="hover:bg-[#fafbf9]">
                  <td className="px-5 py-3.5 font-mono font-semibold text-[#123123]">
                    {offer.code}
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-[#111311]">{offer.title}</p>
                    <p className="text-[11px] text-[#7c857b]">{offer.description}</p>
                  </td>
                  <td className="px-5 py-3.5 font-semibold">
                    {offer.discountType === 'percent'
                      ? `${offer.discountValue}% off`
                      : `₹${offer.discountValue} off`}
                  </td>
                  <td className="px-5 py-3.5">₹{offer.minOrderAmount || 0}</td>
                  <td className="px-5 py-3.5">{offer.usageCount || 0}×</td>
                  <td className="px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => toggleOffer(offer)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors ${
                        offer.isActive
                          ? 'bg-[#e7f991] text-[#123123]'
                          : 'bg-[#eef1ec] text-[#7c857b]'
                      }`}
                    >
                      {offer.isActive ? 'Active' : 'Paused'}
                    </button>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => deleteOffer(offer)}
                      className="p-2 rounded-lg hover:bg-[#b94a3e]/10 text-[#b94a3e]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setModalOpen(false)} />
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#e3e8e1] flex items-center justify-between">
              <h2 className="font-serif text-[26px] leading-none">Create promo code</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-full hover:bg-[#f4f6f3]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateOffer} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">Promo Code *</label>
                <input
                  required
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  placeholder="SPRING20"
                  className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-sm font-mono uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Offer Title *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Spring Sale 20% Off"
                  className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-sm"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Type</label>
                  <CustomSelect
                    variant="field"
                    value={form.discountType}
                    onChange={(val) => setForm({ ...form, discountType: val })}
                    options={[
                      { value: 'percent', label: 'Percent %' },
                      { value: 'fixed', label: 'Fixed ₹' },
                    ]}
                    ariaLabel="Discount type"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Value *</label>
                  <input
                    required
                    type="number"
                    value={form.discountValue}
                    onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Min Order ₹</label>
                  <input
                    type="number"
                    value={form.minOrderAmount}
                    onChange={(e) => setForm({ ...form, minOrderAmount: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-sm"
                  />
                </div>
              </div>
              <div className="pt-3 border-t border-[#e3e8e1] flex justify-end gap-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg border border-[#d6ddd4] text-xs">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-[#123123] text-white text-xs font-medium">
                  Create Offer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {previewOpen && (
        <PromoPopupModal
          previewData={popup}
          initialSlideIndex={safeIdx}
          onClosePreview={() => setPreviewOpen(false)}
        />
      )}
    </AdminShell>
  );
}
