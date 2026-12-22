'use client';

import { useEffect, useState, useRef } from 'react';
import { Plus, Trash2, X, Megaphone, Sparkles, Upload, Loader2, Eye } from 'lucide-react';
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

const EMPTY_POPUP = {
  enabled: false,
  eyebrow: 'NEW SEASON',
  title: 'Atelier Series — Everyday Carry',
  subtitle:
    'Hand-finished Italian leather and 600D aramid protection engineered for flagship devices.',
  image: '/images/real/atelier-sage-3.webp',
  ctaLabel: 'Explore Cases',
  ctaHref: '/shop',
  delaySeconds: 2,
  frequency: 'session',
};

export default function AdminOffersPage() {
  const [offers, setOffers] = useState([]);
  const [settings, setSettings] = useState({
    announcementEnabled: false,
    announcementText: '',
  });
  const [popup, setPopup] = useState(EMPTY_POPUP);
  const [savingPopup, setSavingPopup] = useState(false);
  const [uploadingPopupImg, setUploadingPopupImg] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const popupImgRef = useRef(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_OFFER);
  const [notice, setNotice] = useState('');
  const [savingBanner, setSavingBanner] = useState(false);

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
      setPopup({
        ...EMPTY_POPUP,
        ...sRes.data.promoPopup,
      });
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSaveBanner = async (e) => {
    e.preventDefault();
    setSavingBanner(true);
    try {
      await adminFetch('/settings', { method: 'PATCH', body: settings });
      setNotice('Storefront announcement banner updated live.');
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
      setNotice(
        nextEnabled
          ? `Welcome Ad Popup turned ON — opens after ${next.delaySeconds}s on storefront.`
          : 'Welcome Ad Popup turned OFF.'
      );
    } catch (err) {
      setPopup(popup);
      setNotice(err.message || 'Could not update popup state.');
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
      setPopup((p) => ({ ...p, image: url }));
      setNotice('Popup image uploaded. Click "Save Ad Popup" to publish.');
    } catch (err) {
      setNotice(err.message || 'Image upload failed.');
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
        setPopup({ ...EMPTY_POPUP, ...res.data.promoPopup });
      }
      setNotice(
        popup.enabled
          ? `Ad Popup saved and LIVE (opens after ${popup.delaySeconds}s).`
          : 'Ad Popup saved (currently OFF).'
      );
    } catch (err) {
      setNotice(err.message || 'Could not save ad popup.');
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
      setNotice('Promo offer created and active in checkout.');
      await loadAll();
    } catch (err) {
      setNotice(err.message);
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
    setNotice(`Deleted code ${offer.code}.`);
    await loadAll();
  };

  return (
    <AdminShell
      title="Offers & Promo Codes"
      subtitle="Manage live MongoDB checkout promo codes and the top storefront offer banner"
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
      {notice && (
        <div className="mb-4 px-4 py-2.5 rounded-xl bg-[#e7f991]/60 text-[#123123] text-xs font-medium">
          {notice}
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
            placeholder="Use code ICON15 for 15% off your first mobile case."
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

      {/* Welcome Ad Popup Modal (opens 2s after opening website) */}
      <form
        onSubmit={handleSavePopup}
        className="bg-white rounded-2xl border border-[#e3e8e1] p-6 mb-6 space-y-5"
      >
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#eef2ec] text-[#123123] flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-serif text-[22px] leading-none">
                Welcome Ad Popup
              </h2>
              <p className="text-[11.5px] text-[#6d766c] mt-0.5">
                Editorial promo modal that opens {popup.delaySeconds}s after opening the storefront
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Image Preview + Upload */}
          <div className="lg:col-span-4 space-y-2.5">
            <div className="relative aspect-[4/3] rounded-xl overflow-hidden border border-[#e0e6dd] bg-[#f4f6f3]">
              <img
                src={popup.image || '/images/real/atelier-sage-3.webp'}
                alt="Ad popup preview"
                className="w-full h-full object-cover"
              />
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
                Upload Image
              </button>
              <input
                value={popup.image}
                onChange={(e) => setPopup({ ...popup, image: e.target.value })}
                placeholder="/images/..."
                className="flex-1 min-w-0 h-9 px-3 rounded-lg border border-[#d6ddd4] text-[11.5px] focus:outline-none focus:border-[#123123]"
              />
            </div>
          </div>

          {/* Copy + Timing Fields */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] font-medium text-[#525b51] mb-1">
                Eyebrow Tag
              </label>
              <input
                value={popup.eyebrow}
                onChange={(e) => setPopup({ ...popup, eyebrow: e.target.value })}
                placeholder="NEW SEASON"
                className="w-full h-10 px-3.5 rounded-xl border border-[#d6ddd4] text-xs focus:outline-none focus:border-[#123123]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#525b51] mb-1">
                Headline *
              </label>
              <input
                required
                value={popup.title}
                onChange={(e) => setPopup({ ...popup, title: e.target.value })}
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
                value={popup.subtitle}
                onChange={(e) => setPopup({ ...popup, subtitle: e.target.value })}
                placeholder="Write your promotion, announcement, or launch message..."
                className="w-full p-3.5 rounded-xl border border-[#d6ddd4] text-xs focus:outline-none focus:border-[#123123]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#525b51] mb-1">
                Button Text
              </label>
              <input
                value={popup.ctaLabel}
                onChange={(e) => setPopup({ ...popup, ctaLabel: e.target.value })}
                placeholder="Explore Cases"
                className="w-full h-10 px-3.5 rounded-xl border border-[#d6ddd4] text-xs focus:outline-none focus:border-[#123123]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#525b51] mb-1">
                Button Link
              </label>
              <input
                value={popup.ctaHref}
                onChange={(e) => setPopup({ ...popup, ctaHref: e.target.value })}
                placeholder="/shop or /accessories"
                className="w-full h-10 px-3.5 rounded-xl border border-[#d6ddd4] text-xs focus:outline-none focus:border-[#123123]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#525b51] mb-1">
                Open Delay (seconds)
              </label>
              <input
                type="number"
                min={0}
                max={30}
                value={popup.delaySeconds}
                onChange={(e) =>
                  setPopup({ ...popup, delaySeconds: Number(e.target.value) })
                }
                className="w-full h-10 px-3.5 rounded-xl border border-[#d6ddd4] text-xs focus:outline-none focus:border-[#123123]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#525b51] mb-1">
                Display Frequency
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
        </div>

        <div className="flex justify-end pt-2 border-t border-[#eef1ec]">
          <button
            type="submit"
            disabled={savingPopup}
            className="px-5 py-2.5 rounded-xl bg-[#123123] hover:bg-[#1b4733] text-white text-xs font-medium disabled:opacity-60"
          >
            {savingPopup ? 'Saving...' : 'Save Ad Popup'}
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
          onClosePreview={() => setPreviewOpen(false)}
        />
      )}
    </AdminShell>
  );
}
