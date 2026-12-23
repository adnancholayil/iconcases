'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import CustomSelect from '@/components/ui/CustomSelect';
import ImageField from '@/components/admin/ImageField';
import { adminFetch } from '@/lib/adminApi';

export default function AdminBannersPage() {
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    adminFetch('/settings')
      .then((res) => setSlides(res.data?.heroSlides || []))
      .finally(() => setLoading(false));
  }, []);

  const updateSlide = (idx, patch) => {
    setSlides((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  };

  const addSlide = () => {
    setSlides((prev) => [
      ...prev,
      {
        id: `slide-${Date.now()}`,
        mode: 'full',
        eyebrow: 'NEW DROP',
        headlineTop: 'Minimal armor',
        headlineBottomPrefix: 'for ',
        headlineBottomItalic: 'modern phones.',
        ctaLabel: 'Explore Drop',
        ctaHref: '/shop',
        leftImage: '/uploads/hero-sage-leather.webp',
        rightImage: '/uploads/hero-tech-flatlay.webp',
        image: '/uploads/brand-showcase.webp',
        isActive: true,
        order: prev.length + 1,
      },
    ]);
  };

  const removeSlide = (idx) => {
    if (slides.length <= 1) return;
    setSlides((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    setSaving(true);
    setNotice('');
    try {
      await adminFetch('/settings', {
        method: 'PATCH',
        body: { heroSlides: slides },
      });
      setNotice('Header hero slides saved and live on the storefront.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell
      title="Header & Hero Images"
      subtitle="Upload custom banners or edit hero headlines and CTAs displayed on the home page"
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={addSlide}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#d6ddd4] bg-white hover:bg-[#eef2ec] text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Slide
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#123123] hover:bg-[#1b4733] text-white text-xs font-medium disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Publish Slides'}
          </button>
        </div>
      }
    >
      {notice && (
        <div className="mb-4 px-4 py-2.5 rounded-xl bg-[#e7f991]/60 text-[#123123] text-xs font-medium">
          {notice}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-[#6b736a]">Loading hero slides...</p>
      ) : (
        <div className="space-y-5">
          {slides.map((slide, idx) => (
            <div key={slide.id} className="bg-white rounded-2xl border border-[#e3e8e1] p-6 space-y-5">
              <div className="flex items-center justify-between gap-4 border-b border-[#eef1ec] pb-3">
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-0.5 rounded-md bg-[#123123] text-[#e7f991] text-[11px] font-semibold">
                    Slide {idx + 1}
                  </span>
                  <CustomSelect
                    variant="compact"
                    value={slide.mode}
                    onChange={(val) => updateSlide(idx, { mode: val })}
                    options={[
                      { value: 'split', label: 'Split-Screen (2 Images)' },
                      { value: 'full', label: 'Full-Bleed (1 Image)' },
                    ]}
                    ariaLabel="Hero slide mode"
                  />
                  <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={slide.isActive !== false}
                      onChange={(e) => updateSlide(idx, { isActive: e.target.checked })}
                      className="accent-[#123123]"
                    />
                    Active
                  </label>
                </div>
                {slides.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSlide(idx)}
                    className="p-1.5 rounded-lg text-[#b94a3e] hover:bg-[#b94a3e]/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-medium mb-1">Eyebrow</label>
                  <input
                    value={slide.eyebrow}
                    onChange={(e) => updateSlide(idx, { eyebrow: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium mb-1">Headline Top</label>
                  <input
                    value={slide.headlineTop}
                    onChange={(e) => updateSlide(idx, { headlineTop: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium mb-1">Line 2 Prefix</label>
                  <input
                    value={slide.headlineBottomPrefix}
                    onChange={(e) => updateSlide(idx, { headlineBottomPrefix: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium mb-1">Line 2 Italic</label>
                  <input
                    value={slide.headlineBottomItalic}
                    onChange={(e) => updateSlide(idx, { headlineBottomItalic: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-xs italic"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium mb-1">CTA Label</label>
                  <input
                    value={slide.ctaLabel}
                    onChange={(e) => updateSlide(idx, { ctaLabel: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium mb-1">CTA Link</label>
                  <input
                    value={slide.ctaHref}
                    onChange={(e) => updateSlide(idx, { ctaHref: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-xs"
                  />
                </div>
              </div>

              {slide.mode === 'split' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                  <ImageField
                    label="Left Half Image"
                    value={slide.leftImage}
                    onChange={(url) => updateSlide(idx, { leftImage: url })}
                  />
                  <ImageField
                    label="Right Half Image"
                    value={slide.rightImage}
                    onChange={(url) => updateSlide(idx, { rightImage: url })}
                  />
                </div>
              ) : (
                <div className="pt-2">
                  <ImageField
                    label="Full Background Image"
                    value={slide.image}
                    onChange={(url) => updateSlide(idx, { image: url })}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
