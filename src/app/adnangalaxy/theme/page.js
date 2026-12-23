'use client';

import { useEffect, useState } from 'react';
import { Save, RotateCcw } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import { adminFetch } from '@/lib/adminApi';

const PRESETS = [
  {
    name: 'Icon Forest (Default)',
    theme: {
      forest: '#123123',
      forestLight: '#1b4733',
      sage: '#7c8769',
      newsletterBg: '#7b927a',
      limepill: '#e7f991',
      cardBg: '#f4f4f4',
      saleBadge: '#b94a3e',
      bestBadge: '#789278',
    },
  },
  {
    name: 'Black & White',
    theme: {
      forest: '#0a0a0a',
      forestLight: '#262626',
      sage: '#525252',
      newsletterBg: '#171717',
      limepill: '#ffffff',
      cardBg: '#f5f5f5',
      saleBadge: '#111111',
      bestBadge: '#404040',
    },
  },
  {
    name: 'Obsidian Minimal',
    theme: {
      forest: '#14171a',
      forestLight: '#282d33',
      sage: '#5a626a',
      newsletterBg: '#394047',
      limepill: '#d9f07a',
      cardBg: '#f3f4f6',
      saleBadge: '#c0392b',
      bestBadge: '#4b5563',
    },
  },
  {
    name: 'Espresso Atelier',
    theme: {
      forest: '#2c1e16',
      forestLight: '#453024',
      sage: '#8e735c',
      newsletterBg: '#755c47',
      limepill: '#f0df9e',
      cardBg: '#f6f3ee',
      saleBadge: '#a94438',
      bestBadge: '#7a634f',
    },
  },
  {
    name: 'Coastal Slate',
    theme: {
      forest: '#102a38',
      forestLight: '#1c4154',
      sage: '#5c7c8c',
      newsletterBg: '#4e6f80',
      limepill: '#d8f3c6',
      cardBg: '#f2f5f7',
      saleBadge: '#b94a3e',
      bestBadge: '#4b7387',
    },
  },
];

const COLOR_FIELDS = [
  { key: 'forest', label: 'Primary Navbar & Footer', desc: 'Main dark brand color' },
  { key: 'forestLight', label: 'Primary Hover', desc: 'Button hover accent' },
  { key: 'sage', label: 'Hero Studio Backdrop', desc: 'Secondary earthy tone' },
  { key: 'newsletterBg', label: 'Newsletter Banner', desc: 'Full-width footer banner' },
  { key: 'limepill', label: 'CTA Pill & Cart Badge', desc: 'High-contrast accent' },
  { key: 'cardBg', label: 'Product Card Surface', desc: 'Catalog card background' },
  { key: 'saleBadge', label: 'Sale Badge', desc: 'Discount pill color' },
  { key: 'bestBadge', label: 'Best Seller Badge', desc: 'Featured pill color' },
];

export default function AdminThemePage() {
  const [brandName, setBrandName] = useState('icon');
  const [newsletterHeadline, setNewsletterHeadline] = useState(
    'Join the Icon dispatch for new releases and studio updates'
  );
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(1999);
  const [business, setBusiness] = useState({
    contactEmail: '',
    whatsappNumber: '',
    instagramUrl: '',
    businessAddress: '',
    returnWindowDays: 7,
    lowStockThreshold: 10,
  });
  const [theme, setTheme] = useState(PRESETS[0].theme);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    adminFetch('/settings').then((res) => {
      const d = res.data;
      if (!d) return;
      if (d.brandName) setBrandName(d.brandName);
      if (d.newsletterHeadline) setNewsletterHeadline(d.newsletterHeadline);
      if (d.freeShippingThreshold !== undefined) setFreeShippingThreshold(d.freeShippingThreshold);
      if (d.business) setBusiness((prev) => ({ ...prev, ...d.business }));
      if (d.theme) setTheme((prev) => ({ ...prev, ...d.theme }));
    });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setNotice('');
    try {
      await adminFetch('/settings', {
        method: 'PATCH',
        body: { brandName, newsletterHeadline, freeShippingThreshold, business, theme },
      });
      setNotice('Theme & business settings saved! Refresh any storefront tab to see updates.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell
      title="Color Theme & Brand"
      subtitle="Customize colors across the entire public storefront in real time"
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTheme(PRESETS[0].theme)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#d6ddd4] bg-white text-xs font-medium"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#123123] hover:bg-[#1b4733] text-white text-xs font-medium disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Publish Theme'}
          </button>
        </div>
      }
    >
      {notice && (
        <div className="mb-4 px-4 py-2.5 rounded-xl bg-[#e7f991]/60 text-[#123123] text-xs font-medium">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-5">
          {/* Curated Presets */}
          <div className="bg-white rounded-2xl border border-[#e3e8e1] p-6">
            <h2 className="font-serif text-[24px] leading-none mb-4">Quick presets</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PRESETS.map((preset) => {
                const isActive =
                  String(theme.forest || '').toLowerCase() === preset.theme.forest.toLowerCase() &&
                  String(theme.limepill || '').toLowerCase() === preset.theme.limepill.toLowerCase();
                return (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => setTheme(preset.theme)}
                  className={`p-3.5 rounded-xl border text-left transition-all ${
                    isActive
                      ? 'border-[#123123] ring-1 ring-[#123123] bg-[#f7f9f6]'
                      : 'border-[#dce3da] hover:border-[#123123]'
                  }`}
                >
                  <p className="text-xs font-semibold text-[#111311] mb-2 flex items-center justify-between gap-2">
                    <span>{preset.name}</span>
                    {isActive && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#123123] text-[#e7f991]">
                        Active
                      </span>
                    )}
                  </p>
                  <div className="flex gap-1.5">
                    {[
                      preset.theme.forest,
                      preset.theme.sage,
                      preset.theme.limepill,
                      preset.theme.cardBg,
                      preset.theme.saleBadge,
                    ].map((hex) => (
                      <span
                        key={hex}
                        className="w-6 h-6 rounded-full border border-black/15"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </button>
                );
              })}
            </div>
          </div>

          {/* Individual Color Pickers */}
          <div className="bg-white rounded-2xl border border-[#e3e8e1] p-6">
            <h2 className="font-serif text-[24px] leading-none mb-4">Palette controls</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {COLOR_FIELDS.map((field) => (
                <div key={field.key} className="flex items-center gap-3 p-2.5 rounded-xl bg-[#f7f9f6]">
                  <input
                    type="color"
                    value={theme[field.key] || '#123123'}
                    onChange={(e) => setTheme({ ...theme, [field.key]: e.target.value })}
                    className="w-10 h-10 rounded-lg border-0 bg-transparent cursor-pointer shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-[#111311] truncate">{field.label}</p>
                    <p className="text-[10.5px] text-[#7c857b]">{field.desc}</p>
                  </div>
                  <input
                    type="text"
                    value={theme[field.key] || ''}
                    onChange={(e) => setTheme({ ...theme, [field.key]: e.target.value })}
                    className="w-20 px-2 py-1 rounded border border-[#d6ddd4] bg-white text-[11px] font-mono"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Brand & Copy */}
          <div className="bg-white rounded-2xl border border-[#e3e8e1] p-6 space-y-4">
            <h2 className="font-serif text-[24px] leading-none">Brand settings</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1">Store Wordmark</label>
                <input
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Free Shipping Over (₹)</label>
                <input
                  type="number"
                  value={freeShippingThreshold}
                  onChange={(e) => setFreeShippingThreshold(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Newsletter Headline</label>
              <input
                value={newsletterHeadline}
                onChange={(e) => setNewsletterHeadline(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-sm"
              />
            </div>
          </div>

          {/* Business Contact, WhatsApp, Policies & Alert Thresholds */}
          <div className="bg-white rounded-2xl border border-[#e3e8e1] p-5 space-y-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#6d766c] font-semibold">
                Business Contact &amp; Store Rules
              </p>
              <p className="text-[11.5px] text-[#6d766c] mt-0.5">
                Used for the floating WhatsApp help button, footer links, Contact page, returns policy, and low-stock alerts.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <label className="space-y-1">
                <span className="font-medium text-[#3b433b]">WhatsApp Number (with country code)</span>
                <input
                  type="text"
                  value={business.whatsappNumber || ''}
                  onChange={(e) => setBusiness({ ...business, whatsappNumber: e.target.value })}
                  placeholder="e.g. 919876543210"
                  className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] focus:outline-none focus:border-forest"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#3b433b]">Support Email</span>
                <input
                  type="email"
                  value={business.contactEmail || ''}
                  onChange={(e) => setBusiness({ ...business, contactEmail: e.target.value })}
                  placeholder="support@yourdomain.com"
                  className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] focus:outline-none focus:border-forest"
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-medium text-[#3b433b]">Instagram Profile URL</span>
                <input
                  type="url"
                  value={business.instagramUrl || ''}
                  onChange={(e) => setBusiness({ ...business, instagramUrl: e.target.value })}
                  placeholder="https://instagram.com/yourhandle"
                  className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] focus:outline-none focus:border-forest"
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-medium text-[#3b433b]">Business / Studio Address</span>
                <input
                  type="text"
                  value={business.businessAddress || ''}
                  onChange={(e) => setBusiness({ ...business, businessAddress: e.target.value })}
                  placeholder="City, State, India"
                  className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] focus:outline-none focus:border-forest"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#3b433b]">Return Window (Days)</span>
                <input
                  type="number"
                  min={0}
                  max={60}
                  value={business.returnWindowDays ?? 7}
                  onChange={(e) => setBusiness({ ...business, returnWindowDays: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] focus:outline-none focus:border-forest"
                />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-[#3b433b]">Low-Stock Alert Threshold</span>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={business.lowStockThreshold ?? 10}
                  onChange={(e) => setBusiness({ ...business, lowStockThreshold: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] focus:outline-none focus:border-forest"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Live Mini Preview */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-2xl border border-[#e3e8e1] p-5 sticky top-24 space-y-4">
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#6d766c] font-semibold">
              Live Storefront Preview
            </p>
            <div className="rounded-xl overflow-hidden border border-[#e3e8e1]">
              {/* Mini Navbar */}
              <div
                className="px-4 py-3 flex items-center justify-between text-white"
                style={{ backgroundColor: theme.forest }}
              >
                <span className="text-[10px] opacity-80">Shop · Collections</span>
                <span className="font-serif text-[20px] leading-none">{brandName}</span>
                <span
                  className="px-1.5 py-0.5 rounded-full text-[9px] font-bold"
                  style={{ backgroundColor: theme.limepill, color: theme.forest }}
                >
                  2
                </span>
              </div>

              {/* Mini Hero */}
              <div
                className="p-6 text-center text-white"
                style={{ backgroundColor: theme.sage }}
              >
                <p className="text-[9px] uppercase tracking-[0.2em] opacity-85">Signature Series</p>
                <p className="font-serif text-[28px] leading-tight mt-1">
                  Precision crafted
                </p>
                <span
                  className="inline-block mt-3 px-4 py-1.5 rounded-full text-[11px] font-semibold text-[#111]"
                  style={{ backgroundColor: theme.limepill }}
                >
                  Shop Now
                </span>
              </div>

              {/* Mini Card Row */}
              <div className="p-4 bg-white grid grid-cols-2 gap-3">
                <div className="rounded-lg p-3 relative" style={{ backgroundColor: theme.cardBg }}>
                  <span
                    className="inline-block px-2 py-0.5 rounded-full text-[9px] text-white font-medium"
                    style={{ backgroundColor: theme.saleBadge }}
                  >
                    Sale
                  </span>
                  <div className="h-12 flex items-center justify-center my-2">
                    <img src="/uploads/hero-sage-leather.webp" alt="" className="h-full w-full object-cover rounded" />
                  </div>
                  <p className="text-[10.5px] font-medium">Atelier Leather</p>
                  <p className="text-[10px] text-[#555]">₹2,499</p>
                </div>

                <div className="rounded-lg p-3 relative" style={{ backgroundColor: theme.cardBg }}>
                  <span
                    className="inline-block px-2 py-0.5 rounded-full text-[9px] text-white font-medium"
                    style={{ backgroundColor: theme.bestBadge }}
                  >
                    Best Sellers
                  </span>
                  <div className="h-12 flex items-center justify-center my-2">
                    <img src="/uploads/col-clear-bio.webp" alt="" className="h-full w-full object-cover rounded" />
                  </div>
                  <p className="text-[10.5px] font-medium">Frosted Mint</p>
                  <p className="text-[10px] text-[#555]">₹1,599</p>
                </div>
              </div>

              {/* Mini Newsletter Strip */}
              <div
                className="px-4 py-4 text-white text-center"
                style={{ backgroundColor: theme.newsletterBg }}
              >
                <p className="font-serif text-[16px] leading-tight">{newsletterHeadline}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
