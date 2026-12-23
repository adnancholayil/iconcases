'use client';

import { useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Search,
  CheckCircle2,
  Watch,
} from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import { TableSkeleton } from '@/components/admin/AdminSkeleton';
import CustomSelect from '@/components/ui/CustomSelect';
import MultiImageUploader from '@/components/admin/MultiImageUploader';
import DeviceImagesField from '@/components/admin/DeviceImagesField';
import ProductEverydayCarry from '@/components/admin/ProductEverydayCarry';
import { adminFetch } from '@/lib/adminApi';
import { formatPrice } from '@/lib/format';

const ACCESSORY_CATEGORIES = [
  'Smart Watches',
  'Smart Rings',
  'Audio',
  'Power Banks',
  'Chargers',
  'Wallets',
  'Cables & Straps',
  'Gadgets',
];

const PRESET_OPTIONS = [
  'Standard',
  '41mm',
  '45mm',
  'Size 7',
  'Size 8',
  'Size 9',
  'Size 10',
  'Size 11',
  'MagSafe Universal',
  'USB-C',
  'Universal',
];

const EMPTY_FORM = {
  name: '',
  category: 'Smart Watches',
  collectionSlug: 'accessories',
  price: '',
  costPrice: '',
  compareAtPrice: '',
  badge: 'New',
  countInStock: 30,
  displayOrder: 10,
  shortDescription: '',
  description: '',
  specLabel: '',
  dropRating: '1-Year Warranty',
  thickness: '',
  magsafe: false,
  gallery: [],
  variants: [],
  compatibility: ['Standard'],
  deviceImages: {},
  benefits: '',
  isBestSeller: false,
  isNewArrival: true,
  isFeatured: true,
};

export default function AdminAccessoriesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [customOption, setCustomOption] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  };

  const loadItems = async () => {
    setLoading(true);
    try {
      const res = await adminFetch('/products?productType=accessory');
      setItems(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const openNew = () => {
    setEditingId('');
    setError('');
    setCustomOption('');
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item._id);
    setError('');
    setCustomOption('');
    setForm({
      name: item.name || '',
      category: item.category || 'Smart Watches',
      collectionSlug: item.collectionSlug || 'accessories',
      price: item.price ?? '',
      costPrice: item.costPrice > 0 ? item.costPrice : '',
      compareAtPrice: item.compareAtPrice ?? '',
      badge: item.badge || '',
      countInStock: item.countInStock ?? 25,
      displayOrder: item.displayOrder ?? 10,
      shortDescription: item.shortDescription || '',
      description: item.description || '',
      specLabel: item.specLabel || '',
      dropRating: item.dropRating || '1-Year Warranty',
      thickness: item.thickness || '',
      magsafe: Boolean(item.magsafe),
      gallery:
        Array.isArray(item.gallery) && item.gallery.length > 0
          ? item.gallery
          : item.image
            ? [item.image]
            : [],
      variants: Array.isArray(item.variants)
        ? item.variants.map((v) => ({
            name: v.name || '',
            colorHex: v.colorHex || '#123123',
            gallery:
              Array.isArray(v.gallery) && v.gallery.length > 0
                ? v.gallery
                : v.image
                  ? [v.image]
                  : [],
            deviceImages:
              v.deviceImages && typeof v.deviceImages === 'object' && !Array.isArray(v.deviceImages)
                ? { ...v.deviceImages }
                : {},
            price: v.price ?? '',
            countInStock: v.countInStock ?? 20,
          }))
        : [],
      compatibility: item.compatibility || [],
      deviceImages:
        item.deviceImages && typeof item.deviceImages === 'object' && !Array.isArray(item.deviceImages)
          ? { ...item.deviceImages }
          : {},
      slug: item.slug || '',
      benefits: Array.isArray(item.benefits) ? item.benefits.join('\n') : '',
      isBestSeller: Boolean(item.isBestSeller),
      isNewArrival: Boolean(item.isNewArrival),
      isFeatured: item.isFeatured !== false,
    });
    setModalOpen(true);
  };

  const updateVariantDeviceImage = (idx, model, url) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.map((v, i) => {
        if (i !== idx) return v;
        const nextMap = { ...(v.deviceImages || {}) };
        if (url && String(url).trim()) {
          nextMap[model] = String(url).trim();
        } else {
          delete nextMap[model];
        }
        return { ...v, deviceImages: nextMap };
      }),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || form.price === '') {
      setError('Name and price are required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const cleanDeviceImages = {};
      if (form.deviceImages && typeof form.deviceImages === 'object') {
        Object.entries(form.deviceImages).forEach(([opt, url]) => {
          if (form.compatibility.includes(opt) && String(url || '').trim()) {
            cleanDeviceImages[opt] = String(url).trim();
          }
        });
      }

      const payload = {
        ...form,
        productType: 'accessory',
        collectionSlug: 'accessories',
        price: Number(form.price),
        costPrice: form.costPrice === '' ? 0 : Math.max(0, Number(form.costPrice) || 0),
        compareAtPrice: form.compareAtPrice === '' ? null : Number(form.compareAtPrice),
        badge: form.badge || null,
        image: form.gallery[0] || form.variants[0]?.gallery?.[0] || '/uploads/ad-accessories.webp',
        gallery: form.gallery,
        deviceImages: cleanDeviceImages,
        variants: form.variants.map((v) => {
          const cleanVDeviceImages = {};
          if (v.deviceImages && typeof v.deviceImages === 'object') {
            Object.entries(v.deviceImages).forEach(([opt, url]) => {
              if (form.compatibility.includes(opt) && String(url || '').trim()) {
                cleanVDeviceImages[opt] = String(url).trim();
              }
            });
          }
          return {
            name: v.name,
            colorHex: v.colorHex,
            image: v.gallery?.[0] || '',
            gallery: v.gallery || [],
            deviceImages: cleanVDeviceImages,
            price: v.price === '' ? null : Number(v.price),
            countInStock: Number(v.countInStock) || 0,
          };
        }),
      };

      if (editingId) {
        await adminFetch(`/products/${editingId}`, { method: 'PATCH', body: payload });
        flash('Accessory updated');
      } else {
        await adminFetch('/products', { method: 'POST', body: payload });
        flash('Accessory created');
      }
      setModalOpen(false);
      await loadItems();
    } catch (err) {
      setError(err.message || 'Could not save accessory.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    await adminFetch(`/products/${id}`, { method: 'DELETE' });
    flash('Accessory deleted');
    await loadItems();
  };

  const toggleOption = (opt) => {
    setForm((prev) => {
      const exists = prev.compatibility.includes(opt);
      return {
        ...prev,
        compatibility: exists
          ? prev.compatibility.filter((c) => c !== opt)
          : [...prev.compatibility, opt],
      };
    });
  };

  const addCustomOption = () => {
    const clean = customOption.trim();
    if (!clean) return;
    if (!form.compatibility.includes(clean)) {
      setForm((prev) => ({ ...prev, compatibility: [...prev.compatibility, clean] }));
    }
    setCustomOption('');
  };

  const addVariant = () => {
    setForm((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        { name: '', colorHex: '#123123', gallery: [], price: '', countInStock: 20 },
      ],
    }));
  };

  const updateVariant = (idx, patch) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.map((v, i) => (i === idx ? { ...v, ...patch } : v)),
    }));
  };

  const removeVariant = (idx) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== idx),
    }));
  };

  const visibleItems = items.filter((item) => {
    const matchCat = catFilter === 'all' || item.category === catFilter;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      item.name?.toLowerCase().includes(q) ||
      item.category?.toLowerCase().includes(q) ||
      item.sku?.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <AdminShell
      title="Accessories & Gadgets"
      subtitle={`${items.length} trending tech items live on /accessories`}
      actions={
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#123123] hover:bg-[#1b4733] text-white text-xs font-medium transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Accessory
        </button>
      }
    >
      {toast && (
        <div
          className="fixed inset-x-4 bottom-5 sm:left-auto sm:right-5 sm:inset-x-auto z-[110] flex justify-center sm:justify-end pointer-events-none"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
          <div className="pointer-events-auto animate-fade-up w-fit max-w-full sm:max-w-sm px-4 py-2.5 rounded-2xl sm:rounded-full bg-[#123123] text-[#e7f991] text-xs font-medium shadow-lg inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="leading-snug break-words min-w-0">{toast}</span>
          </div>
        </div>
      )}

      {/* Search & Category Filter */}
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-xs">
          <Search className="w-4 h-4 text-[#7c857b] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search watches, rings, chargers..."
            className="w-full h-10 pl-10 pr-4 rounded-full border border-[#d6ddd4] bg-white text-xs focus:outline-none focus:border-[#123123]"
          />
        </div>
        <CustomSelect
          variant="pill"
          value={catFilter}
          onChange={setCatFilter}
          options={[
            { value: 'all', label: 'All Categories' },
            ...ACCESSORY_CATEGORIES.map((c) => ({ value: c, label: c })),
          ]}
          ariaLabel="Filter accessories by category"
        />
      </div>

      {/* Items List */}
      {loading ? (
        <TableSkeleton rows={5} />
      ) : visibleItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#e3e8e1] p-12 text-center">
          <Watch className="w-8 h-8 text-[#7a8479] mx-auto mb-3 stroke-[1.5]" />
          <p className="text-sm font-medium text-[#111311]">No accessories yet</p>
          <p className="text-xs text-[#6d766c] mt-1 mb-5">
            Add smart watches, smart rings, earbuds, chargers, or wallets.
          </p>
          <button
            type="button"
            onClick={openNew}
            className="px-5 py-2 rounded-full bg-[#123123] text-white text-xs font-medium"
          >
            + Add First Accessory
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visibleItems.map((item) => (
            <div
              key={item._id}
              className="bg-white rounded-2xl border border-[#e3e8e1] p-4 flex items-center gap-4"
            >
              <img
                src={item.image}
                alt={item.name}
                className="w-16 h-16 rounded-xl bg-[#f4f6f3] p-1.5 object-contain shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-[10.5px] uppercase tracking-wider font-semibold text-[#5a6659]">
                  {item.category}
                </p>
                <p className="text-sm font-semibold text-[#111311] truncate">{item.name}</p>
                <div className="mt-1 flex items-center gap-2 text-xs">
                  <span className="font-semibold text-[#123123]">{formatPrice(item.price)}</span>
                  <span className="text-[#788277]">· Stock {item.countInStock}</span>
                  {item.badge && (
                    <span className="px-2 py-0.5 rounded-full bg-[#eef3ec] text-[#123123] text-[10px] font-semibold">
                      {item.badge}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex flex-col gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  aria-label="Edit"
                  className="p-2 rounded-lg bg-[#f4f6f3] hover:bg-[#123123] hover:text-white text-[#2f372f] transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item._id, item.name)}
                  aria-label="Delete"
                  className="p-2 rounded-lg bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-[#0b1a12]/60 backdrop-blur-[2px]" onClick={() => setModalOpen(false)} />
          <form
            onSubmit={handleSave}
            className="relative w-full max-w-[680px] max-h-[90vh] bg-white rounded-3xl shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-[#eef1ec] flex items-center justify-between shrink-0">
              <h2 className="font-serif text-[28px] leading-none text-[#111311]">
                {editingId ? 'Edit accessory' : 'Add accessory / gadget'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="w-8 h-8 rounded-full bg-[#f4f6f3] flex items-center justify-center">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-5">
              {/* Basic Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#2f362f] mb-1">
                    Product Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. Icon Chrono S1 Smart Watch"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#d6ddd4] text-sm focus:outline-none focus:border-[#123123]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2f362f] mb-1">
                    Category *
                  </label>
                  <CustomSelect
                    variant="field"
                    value={form.category}
                    onChange={(val) => setForm((f) => ({ ...f, category: val }))}
                    options={ACCESSORY_CATEGORIES}
                    ariaLabel="Accessory category"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2f362f] mb-1">
                    Badge
                  </label>
                  <CustomSelect
                    variant="field"
                    value={form.badge}
                    onChange={(val) => setForm((f) => ({ ...f, badge: val }))}
                    options={[
                      { value: '', label: 'None' },
                      { value: 'New', label: 'New' },
                      { value: 'Best Sellers', label: 'Best Sellers' },
                      { value: 'Sale', label: 'Sale' },
                    ]}
                    ariaLabel="Badge"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#2f362f] mb-1">Price (₹) *</label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.price}
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                    className="w-full h-10 px-3 rounded-xl border border-[#d6ddd4] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2f362f] mb-1">Buy Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.costPrice}
                    onChange={(e) => setForm((f) => ({ ...f, costPrice: e.target.value }))}
                    placeholder="Private"
                    className="w-full h-10 px-3 rounded-xl border border-[#d6ddd4] text-sm"
                  />
                  <p className="text-[10px] text-[#6d766c] mt-1">
                    {form.costPrice !== '' && Number(form.price) > 0
                      ? `Profit: ₹${Math.round(Number(form.price) - Number(form.costPrice))}`
                      : 'Admin only'}
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2f362f] mb-1">MRP (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.compareAtPrice}
                    onChange={(e) => setForm((f) => ({ ...f, compareAtPrice: e.target.value }))}
                    placeholder="Optional"
                    className="w-full h-10 px-3 rounded-xl border border-[#d6ddd4] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2f362f] mb-1">Stock</label>
                  <input
                    type="number"
                    min="0"
                    value={form.countInStock}
                    onChange={(e) => setForm((f) => ({ ...f, countInStock: e.target.value }))}
                    className="w-full h-10 px-3 rounded-xl border border-[#d6ddd4] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2f362f] mb-1">Order #</label>
                  <input
                    type="number"
                    value={form.displayOrder}
                    onChange={(e) => setForm((f) => ({ ...f, displayOrder: e.target.value }))}
                    className="w-full h-10 px-3 rounded-xl border border-[#d6ddd4] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#2f362f] mb-1">Spec Pill</label>
                  <input
                    value={form.specLabel}
                    onChange={(e) => setForm((f) => ({ ...f, specLabel: e.target.value }))}
                    placeholder="e.g. AMOLED · IP68"
                    className="w-full h-10 px-3 rounded-xl border border-[#d6ddd4] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2f362f] mb-1">Warranty</label>
                  <input
                    value={form.dropRating}
                    onChange={(e) => setForm((f) => ({ ...f, dropRating: e.target.value }))}
                    placeholder="1-Year Warranty"
                    className="w-full h-10 px-3 rounded-xl border border-[#d6ddd4] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2f362f] mb-1">Build / Size</label>
                  <input
                    value={form.thickness}
                    onChange={(e) => setForm((f) => ({ ...f, thickness: e.target.value }))}
                    placeholder="e.g. Titanium 10mm"
                    className="w-full h-10 px-3 rounded-xl border border-[#d6ddd4] text-xs"
                  />
                </div>
              </div>

              {/* Images */}
              <div className="pt-4 border-t border-[#eaede8]">
                <p className="text-[10.5px] uppercase tracking-[0.16em] text-[#6d7a6c] font-semibold mb-2.5">
                  Photos
                </p>
                <MultiImageUploader
                  images={form.gallery}
                  onChange={(updater) =>
                    setForm((prev) => ({
                      ...prev,
                      gallery: typeof updater === 'function' ? updater(prev.gallery) : updater,
                    }))
                  }
                />
              </div>

              {/* Color Variants */}
              <div className="pt-4 border-t border-[#eaede8] space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-[10.5px] uppercase tracking-[0.16em] text-[#6d7a6c] font-semibold">
                    Color Variants (Optional)
                  </p>
                  <button
                    type="button"
                    onClick={addVariant}
                    className="text-xs font-semibold text-[#123123] hover:underline inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Color
                  </button>
                </div>
                {form.variants.map((v, idx) => (
                  <div key={idx} className="rounded-xl border border-[#e0e6dd] bg-[#f8faf7] p-3.5 space-y-3">
                    <div className="flex items-center gap-2.5">
                      <input
                        type="color"
                        value={v.colorHex}
                        onChange={(e) => updateVariant(idx, { colorHex: e.target.value })}
                        className="w-9 h-9 rounded-lg border border-[#d6ddd4] cursor-pointer"
                      />
                      <input
                        value={v.name}
                        onChange={(e) => updateVariant(idx, { name: e.target.value })}
                        placeholder="Color name (e.g. Titanium Black)"
                        className="flex-1 h-9 px-3 rounded-lg border border-[#d6ddd4] bg-white text-xs"
                      />
                      <input
                        type="number"
                        value={v.price}
                        onChange={(e) => updateVariant(idx, { price: e.target.value })}
                        placeholder="Price ₹"
                        className="w-24 h-9 px-2.5 rounded-lg border border-[#d6ddd4] bg-white text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => removeVariant(idx)}
                        className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <MultiImageUploader
                      images={v.gallery || []}
                      onChange={(updater) =>
                        setForm((prev) => ({
                          ...prev,
                          variants: prev.variants.map((item, i) =>
                            i === idx
                              ? {
                                  ...item,
                                  gallery:
                                    typeof updater === 'function'
                                      ? updater(item.gallery || [])
                                      : updater,
                                }
                              : item
                          ),
                        }))
                      }
                    />
                  </div>
                ))}
              </div>

              {/* Options / Sizes (41mm, 45mm, Ring Size 7-11, etc.) */}
              <div className="pt-4 border-t border-[#eaede8] space-y-2.5">
                <p className="text-[10.5px] uppercase tracking-[0.16em] text-[#6d7a6c] font-semibold">
                  Sizes / Editions
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {Array.from(new Set([...PRESET_OPTIONS, ...form.compatibility])).map((opt) => {
                    const active = form.compatibility.includes(opt);
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => toggleOption(opt)}
                        className={`px-3 py-1 rounded-full text-[11px] font-medium border ${
                          active
                            ? 'bg-[#123123] text-white border-[#123123]'
                            : 'bg-white text-[#4c554b] border-[#d6ddd4]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2">
                  <input
                    value={customOption}
                    onChange={(e) => setCustomOption(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomOption();
                      }
                    }}
                    placeholder="Add custom size / edition (e.g. 49mm Ultra)..."
                    className="flex-1 h-9 px-3 rounded-lg border border-[#d6ddd4] text-xs"
                  />
                  <button
                    type="button"
                    onClick={addCustomOption}
                    className="px-4 h-9 rounded-lg bg-[#eef3ec] text-[#123123] text-xs font-medium"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Size / Edition × Color Visual Photo Studio */}
              <DeviceImagesField
                mode="accessory"
                devices={form.compatibility}
                variants={form.variants}
                deviceImages={form.deviceImages}
                defaultImage={form.gallery?.[0] || form.variants?.[0]?.gallery?.[0] || ''}
                onChangeDeviceImages={(nextMap) =>
                  setForm((prev) => ({ ...prev, deviceImages: nextMap }))
                }
                onChangeVariantDeviceImage={updateVariantDeviceImage}
              />

              {/* Descriptions */}
              <div className="pt-4 border-t border-[#eaede8] space-y-3">
                <input
                  value={form.shortDescription}
                  onChange={(e) => setForm((f) => ({ ...f, shortDescription: e.target.value }))}
                  placeholder="Short one-line description"
                  className="w-full h-10 px-3.5 rounded-xl border border-[#d6ddd4] text-xs"
                />
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Full description..."
                  className="w-full p-3 rounded-xl border border-[#d6ddd4] text-xs"
                />
                <textarea
                  rows={2}
                  value={form.benefits}
                  onChange={(e) => setForm((f) => ({ ...f, benefits: e.target.value }))}
                  placeholder="Highlights (one per line)"
                  className="w-full p-3 rounded-xl border border-[#d6ddd4] text-xs"
                />
              </div>

              {/* Optional Product-Specific Everyday Carry Media */}
              <ProductEverydayCarry productSlug={editingId ? form.slug : ''} />

              <div className="flex flex-wrap gap-5 text-xs font-medium">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.magsafe}
                    onChange={(e) => setForm((f) => ({ ...f, magsafe: e.target.checked }))}
                  />
                  MagSafe Compatible
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isBestSeller}
                    onChange={(e) => setForm((f) => ({ ...f, isBestSeller: e.target.checked }))}
                  />
                  Best Seller
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isNewArrival}
                    onChange={(e) => setForm((f) => ({ ...f, isNewArrival: e.target.checked }))}
                  />
                  New Arrival
                </label>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#eef1ec] bg-[#fafbf9] space-y-2.5 shrink-0">
              {error && (
                <p
                  role="alert"
                  className="text-xs text-[#9c372d] bg-[#b94a3e]/10 border border-[#b94a3e]/20 px-3 py-2 rounded-xl font-medium"
                >
                  {error}
                </p>
              )}
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2 rounded-full border border-[#d6ddd4] text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 rounded-full bg-[#123123] hover:bg-[#1b4733] text-white text-xs font-medium disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Accessory'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
