'use client';

import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X, Check } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import { TableSkeleton } from '@/components/admin/AdminSkeleton';
import CustomSelect from '@/components/ui/CustomSelect';
import MultiImageUploader from '@/components/admin/MultiImageUploader';
import DeviceImagesField from '@/components/admin/DeviceImagesField';
import ProductEverydayCarry from '@/components/admin/ProductEverydayCarry';
import Pagination from '@/components/ui/Pagination';
import { adminFetch } from '@/lib/adminApi';
import { formatPrice } from '@/lib/format';

const STANDARD_DEVICES = [
  'iPhone 16 Pro Max',
  'iPhone 16 Pro',
  'iPhone 16 Plus',
  'iPhone 16',
  'iPhone 15 Pro Max',
  'iPhone 15 Pro',
  'iPhone 14 Pro Max',
  'iPhone 14 Pro',
  'Galaxy S25 Ultra',
  'Galaxy S24 Ultra',
  'Pixel 9 Pro',
];

const EMPTY_FORM = {
  name: '',
  sku: '',
  category: 'MagSafe',
  collectionSlug: 'magsafe',
  price: 1899,
  costPrice: '',
  compareAtPrice: '',
  badge: '',
  countInStock: 50,
  displayOrder: 10,
  thickness: '1.6 mm slim profile',
  dropRating: '10 ft / 3.0 m drop tested',
  shortDescription: '',
  description: '',
  compatibility: ['iPhone 16 Pro Max', 'iPhone 16 Pro', 'iPhone 16', 'iPhone 15 Pro'],
  deviceImages: {},
  benefits: 'Raised lens protection\nN52 MagSafe array\nMicrofiber interior lining',
  gallery: [],
  variants: [],
  isBestSeller: false,
  isNewArrival: true,
  isFeatured: true,
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [customDevice, setCustomDevice] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [page, setPage] = useState(1);
  const adminPageSize = 10;

  const loadData = async () => {
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([
        adminFetch('/products?productType=case'),
        adminFetch('/categories'),
      ]);
      setProducts(pRes.data || []);
      setCategories(cRes.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      displayOrder: products.length + 1,
      collectionSlug: categories[0]?.slug || 'magsafe',
      gallery: [],
      variants: [],
    });
    setCustomDevice('');
    setFeedback({ type: '', text: '' });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    const existingGallery =
      Array.isArray(p.gallery) && p.gallery.length > 0
        ? p.gallery
        : p.image
        ? [p.image]
        : [];
    setForm({
      name: p.name || '',
      slug: p.slug || '',
      sku: p.sku || '',
      category: p.category || 'MagSafe',
      collectionSlug: p.collectionSlug || 'magsafe',
      price: p.price ?? 1899,
      costPrice: p.costPrice > 0 ? p.costPrice : '',
      compareAtPrice: p.compareAtPrice ?? '',
      badge: p.badge || '',
      countInStock: p.countInStock ?? 0,
      displayOrder: p.displayOrder ?? 10,
      thickness: p.thickness || '1.6 mm slim profile',
      dropRating: p.dropRating || '10 ft / 3.0 m drop tested',
      shortDescription: p.shortDescription || '',
      description: p.description || '',
      compatibility: Array.isArray(p.compatibility) && p.compatibility.length > 0
        ? p.compatibility
        : ['iPhone 16 Pro Max', 'iPhone 16 Pro'],
      deviceImages:
        p.deviceImages && typeof p.deviceImages === 'object' && !Array.isArray(p.deviceImages)
          ? { ...p.deviceImages }
          : {},
      benefits: (p.benefits || []).join('\n'),
      gallery: existingGallery,
      variants: Array.isArray(p.variants)
        ? p.variants.map((v) => ({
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
            countInStock: v.countInStock ?? 25,
          }))
        : [],
      isBestSeller: Boolean(p.isBestSeller),
      isNewArrival: Boolean(p.isNewArrival),
      isFeatured: p.isFeatured !== false,
    });
    setCustomDevice('');
    setFeedback({ type: '', text: '' });
    setModalOpen(true);
  };

  const toggleDevice = (model) => {
    setForm((prev) => {
      const has = prev.compatibility.includes(model);
      return {
        ...prev,
        compatibility: has
          ? prev.compatibility.filter((m) => m !== model)
          : [...prev.compatibility, model],
      };
    });
  };

  const addCustomDevice = () => {
    const m = customDevice.trim();
    if (!m) return;
    if (!form.compatibility.includes(m)) {
      setForm((prev) => ({ ...prev, compatibility: [...prev.compatibility, m] }));
    }
    setCustomDevice('');
  };

  const addVariant = () => {
    setForm((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        {
          name: '',
          colorHex: '#123123',
          gallery: [],
          deviceImages: {},
          price: '',
          countInStock: 25,
        },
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

  const updateVariantGallery = (idx, updater) => {
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.map((v, i) => {
        if (i !== idx) return v;
        const nextGallery =
          typeof updater === 'function' ? updater(v.gallery) : updater;
        return { ...v, gallery: nextGallery };
      }),
    }));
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
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      // Warn clearly if a variant is incomplete
      for (let i = 0; i < form.variants.length; i += 1) {
        const v = form.variants[i];
        const hasName = v.name && v.name.trim().length > 0;
        const hasImages = Array.isArray(v.gallery) && v.gallery.length > 0;
        if (hasName && !hasImages) {
          throw new Error(`Please upload at least one image for color variant "${v.name.trim()}".`);
        }
        if (!hasName && hasImages) {
          throw new Error(`Please enter a color name for Variant ${i + 1}.`);
        }
      }
      const cleanVariants = form.variants
        .filter((v) => v.name.trim() && v.gallery.length > 0)
        .map((v) => {
          const cleanVDeviceImages = {};
          if (v.deviceImages && typeof v.deviceImages === 'object') {
            Object.entries(v.deviceImages).forEach(([model, url]) => {
              if (form.compatibility.includes(model) && String(url || '').trim()) {
                cleanVDeviceImages[model] = String(url).trim();
              }
            });
          }
          return {
            name: v.name.trim(),
            colorHex: v.colorHex || '#123123',
            image: v.gallery[0],
            gallery: v.gallery,
            deviceImages: cleanVDeviceImages,
            price: v.price === '' ? null : Number(v.price),
            countInStock: Number(v.countInStock) >= 0 ? Number(v.countInStock) : 25,
          };
        });

      const mainImage =
        form.gallery[0] ||
        cleanVariants[0]?.image ||
        '/uploads/hero-sage-leather.webp';
      const finalGallery =
        form.gallery.length > 0
          ? form.gallery
          : cleanVariants[0]?.gallery || [mainImage];

      const cleanDeviceImages = {};
      if (form.deviceImages && typeof form.deviceImages === 'object') {
        Object.entries(form.deviceImages).forEach(([model, url]) => {
          if (form.compatibility.includes(model) && String(url || '').trim()) {
            cleanDeviceImages[model] = String(url).trim();
          }
        });
      }

      const payload = {
        ...form,
        image: mainImage,
        gallery: finalGallery,
        variants: cleanVariants,
        deviceImages: cleanDeviceImages,
        badge: form.badge || null,
        costPrice: form.costPrice === '' ? 0 : Math.max(0, Number(form.costPrice) || 0),
        compareAtPrice:
          form.compareAtPrice === '' ? null : Number(form.compareAtPrice),
      };

      if (editingId) {
        await adminFetch(`/products/${editingId}`, {
          method: 'PATCH',
          body: payload,
        });
        setFeedback({ type: 'ok', text: 'Product updated on live storefront.' });
      } else {
        await adminFetch('/products', { method: 'POST', body: payload });
        setFeedback({ type: 'ok', text: 'New product created and published.' });
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setFeedback({ type: 'err', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}" permanently?`)) return;
    try {
      await adminFetch(`/products/${product._id}`, { method: 'DELETE' });
      setFeedback({ type: 'ok', text: `Deleted "${product.name}".` });
      await loadData();
    } catch (err) {
      setFeedback({ type: 'err', text: err.message });
    }
  };

  const totalPages = Math.max(1, Math.ceil(products.length / adminPageSize));
  const safePage = Math.min(page, totalPages);
  const visibleProducts = products.slice(
    (safePage - 1) * adminPageSize,
    safePage * adminPageSize
  );

  return (
    <AdminShell
      title="Products"
      subtitle={`${products.length} mobile cases published in local MongoDB`}
      actions={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#123123] hover:bg-[#1b4733] text-white text-xs font-medium transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          New Product
        </button>
      }
    >
      {feedback.text && !modalOpen && (
        <div
          className={`mb-4 px-4 py-2.5 rounded-xl text-xs font-medium ${
            feedback.type === 'err'
              ? 'bg-[#b94a3e]/10 text-[#b94a3e]'
              : 'bg-[#e7f991]/50 text-[#123123]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-[#e3e8e1] overflow-hidden">
        {loading ? (
          <TableSkeleton rows={5} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f7f9f6] text-[#6a7369] uppercase tracking-wider text-[10.5px]">
                <tr>
                  <th className="px-5 py-3">Case</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Price</th>
                  <th className="px-5 py-3">Colors</th>
                  <th className="px-5 py-3">Stock</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef1ec]">
                {visibleProducts.map((p) => (
                  <tr key={p._id} className="hover:bg-[#fafbf9]">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-lg bg-[#f4f4f4] p-1 flex items-center justify-center shrink-0">
                          <img src={p.image} alt={p.name} className="w-full h-full object-contain" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-[#111311] truncate">{p.name}</p>
                          <p className="text-[11px] text-[#7c857b]">
                            {p.sku} · #{p.displayOrder}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-[#2f362f] font-medium">{p.category}</span>
                      <p className="text-[10.5px] text-[#7c857b]">{p.collectionSlug}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="font-semibold text-[#123123]">{formatPrice(p.price)}</span>
                      {p.compareAtPrice && (
                        <span className="ml-1.5 text-[#8c948b] line-through">
                          {formatPrice(p.compareAtPrice)}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      {p.variants?.length > 0 ? (
                        <div className="flex items-center gap-1">
                          {p.variants.slice(0, 5).map((v) => (
                            <span
                              key={v.name}
                              title={v.name}
                              className="w-4 h-4 rounded-full border border-black/15"
                              style={{ backgroundColor: v.colorHex || '#123123' }}
                            />
                          ))}
                          {p.variants.length > 5 && (
                            <span className="text-[10px] text-[#6d766c]">+{p.variants.length - 5}</span>
                          )}
                        </div>
                      ) : (
                        <span className="text-[#9aa198]">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                          p.countInStock <= 35
                            ? 'bg-[#b94a3e]/10 text-[#b94a3e]'
                            : 'bg-[#eef2ec] text-[#123123]'
                        }`}
                      >
                        {p.countInStock}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="p-2 rounded-lg hover:bg-[#eef2ec] text-[#123123] transition-colors mr-1"
                        title="Edit"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p)}
                        className="p-2 rounded-lg hover:bg-[#b94a3e]/10 text-[#b94a3e] transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Pagination
        currentPage={safePage}
        totalPages={totalPages}
        totalItems={products.length}
        pageSize={adminPageSize}
        onPageChange={(next) => {
          setPage(next);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Clean Simple Product Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-5">
          <div
            className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
            onClick={() => setModalOpen(false)}
          />
          <div className="relative w-full max-w-2xl max-h-[92vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#e3e8e1] flex items-center justify-between shrink-0 bg-[#fbfcfa]">
              <div>
                <h2 className="font-serif text-[26px] leading-none text-[#111311]">
                  {editingId ? 'Edit product' : 'New product'}
                </h2>
                <p className="text-[11px] text-[#6d766c] mt-1">
                  Upload photos, add color variants, and publish directly to your storefront
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full hover:bg-[#eef2ec] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 min-h-0 flex flex-col overflow-hidden">
              <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-6">
              {feedback.text && (
                <div className="p-3 rounded-xl bg-[#b94a3e]/10 text-[#b94a3e] text-xs font-medium">
                  {feedback.text}
                </div>
              )}

              {/* Section 1: Basic Info */}
              <div className="space-y-3.5">
                <p className="text-[10.5px] uppercase tracking-[0.16em] text-[#6d7a6c] font-semibold">
                  1 · Basic Details
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-[#2f362f] mb-1">
                      Product Name *
                    </label>
                    <input
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g. Atelier Sage Leather Case"
                      className="w-full px-3.5 py-2 rounded-lg border border-[#d6ddd4] text-sm focus:outline-none focus:border-[#123123]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#2f362f] mb-1">
                      Badge
                    </label>
                    <CustomSelect
                      variant="field"
                      value={form.badge}
                      onChange={(val) => setForm({ ...form, badge: val })}
                      options={[
                        { value: '', label: 'None' },
                        { value: 'Sale', label: 'Sale' },
                        { value: 'Best Sellers', label: 'Best Sellers' },
                        { value: 'New', label: 'New' },
                      ]}
                      ariaLabel="Product badge"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#2f362f] mb-1">
                      Price (₹) *
                    </label>
                    <input
                      required
                      type="number"
                      min="0"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#2f362f] mb-1">
                      Buy Price (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={form.costPrice}
                      onChange={(e) => setForm({ ...form, costPrice: e.target.value })}
                      placeholder="Private"
                      className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-sm"
                    />
                    <p className="text-[10px] text-[#6d766c] mt-1">
                      {form.costPrice !== '' && Number(form.price) > 0
                        ? `Profit: ₹${Math.round(Number(form.price) - Number(form.costPrice))}`
                        : 'Admin only'}
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#2f362f] mb-1">
                      MRP (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={form.compareAtPrice}
                      onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })}
                      placeholder="Optional"
                      className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#2f362f] mb-1">
                      Stock
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={form.countInStock}
                      onChange={(e) => setForm({ ...form, countInStock: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#2f362f] mb-1">
                      Order #
                    </label>
                    <input
                      type="number"
                      value={form.displayOrder}
                      onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#2f362f] mb-1">
                      Category *
                    </label>
                    <CustomSelect
                      variant="field"
                      value={form.category}
                      onChange={(val) => setForm({ ...form, category: val })}
                      options={['Leather', 'MagSafe', 'Armor', 'Clear', 'Bio-Flex']}
                      ariaLabel="Category"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#2f362f] mb-1">
                      Collection *
                    </label>
                    <CustomSelect
                      variant="field"
                      value={form.collectionSlug}
                      onChange={(val) => setForm({ ...form, collectionSlug: val })}
                      options={categories.map((c) => ({
                        value: c.slug,
                        label: c.name,
                      }))}
                      ariaLabel="Collection"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Product Images (Pure Upload Only, Multi-Image) */}
              <div className="pt-5 border-t border-[#eaede8]">
                <p className="text-[10.5px] uppercase tracking-[0.16em] text-[#6d7a6c] font-semibold mb-3">
                  2 · Product Images
                </p>
                <MultiImageUploader
                  label="Main Gallery Photos"
                  images={form.gallery}
                  onChange={(updater) =>
                    setForm((prev) => ({
                      ...prev,
                      gallery:
                        typeof updater === 'function'
                          ? updater(prev.gallery)
                          : updater,
                    }))
                  }
                />
              </div>

              {/* Section 3: Color Variants Builder */}
              <div className="pt-5 border-t border-[#eaede8] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[10.5px] uppercase tracking-[0.16em] text-[#6d7a6c] font-semibold">
                      3 · Color Variants ({form.variants.length})
                    </p>
                    <p className="text-[11px] text-[#7c857b] mt-0.5">
                      Add colors with separate photos — cards auto-cycle variant images every 3 seconds
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addVariant}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#eef2ec] hover:bg-[#123123] text-[#123123] hover:text-white text-xs font-medium transition-colors shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Color
                  </button>
                </div>

                {form.variants.length === 0 ? (
                  <p className="text-xs text-[#8a9188] italic bg-[#f8faf7] rounded-xl px-4 py-3 border border-[#e7ece5]">
                    No color variants yet. Click “+ Add Color” to add selectable color options.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {form.variants.map((variant, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-[#dce3da] bg-[#fafbf9] p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-[#123123]">
                            Variant {idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeVariant(idx)}
                            className="text-[11px] text-[#b94a3e] hover:underline"
                          >
                            Remove
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                          <div className="sm:col-span-5">
                            <label className="block text-[11px] font-medium text-[#4a534a] mb-1">
                              Color Name *
                            </label>
                            <input
                              value={variant.name}
                              onChange={(e) => updateVariant(idx, { name: e.target.value })}
                              placeholder="e.g. Desert Titanium"
                              className="w-full px-3 py-1.5 rounded-lg border border-[#d6ddd4] bg-white text-xs"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-medium text-[#4a534a] mb-1">
                              Swatch
                            </label>
                            <input
                              type="color"
                              value={variant.colorHex}
                              onChange={(e) => updateVariant(idx, { colorHex: e.target.value })}
                              className="w-full h-8 rounded-lg border border-[#d6ddd4] bg-white cursor-pointer"
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <label className="block text-[11px] font-medium text-[#4a534a] mb-1">
                              Price Override (₹)
                            </label>
                            <input
                              type="number"
                              value={variant.price}
                              onChange={(e) => updateVariant(idx, { price: e.target.value })}
                              placeholder="Same"
                              className="w-full px-3 py-1.5 rounded-lg border border-[#d6ddd4] bg-white text-xs"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-medium text-[#4a534a] mb-1">
                              Stock
                            </label>
                            <input
                              type="number"
                              value={variant.countInStock}
                              onChange={(e) =>
                                updateVariant(idx, { countInStock: Number(e.target.value) })
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg border border-[#d6ddd4] bg-white text-xs"
                            />
                          </div>
                        </div>

                        <MultiImageUploader
                          label="Variant Images"
                          images={variant.gallery}
                          onChange={(updater) => updateVariantGallery(idx, updater)}
                          compact
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Section 4: Descriptions & Supported Devices */}
              <div className="pt-5 border-t border-[#eaede8] space-y-4">
                <p className="text-[10.5px] uppercase tracking-[0.16em] text-[#6d7a6c] font-semibold">
                  4 · Description & Devices
                </p>

                <div>
                  <label className="block text-xs font-medium text-[#2f362f] mb-1">
                    Short Description
                  </label>
                  <input
                    value={form.shortDescription}
                    onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                    placeholder="One-line summary shown in product highlights"
                    className="w-full px-3.5 py-2 rounded-lg border border-[#d6ddd4] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#2f362f] mb-1">
                    Full Description
                  </label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Describe material, grip, protection, and MagSafe feel..."
                    className="w-full px-3.5 py-2 rounded-lg border border-[#d6ddd4] text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#2f362f] mb-2">
                    Supported Devices ({form.compatibility.length})
                  </label>
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {Array.from(new Set([...STANDARD_DEVICES, ...form.compatibility])).map((model) => {
                      const active = form.compatibility.includes(model);
                      return (
                        <button
                          key={model}
                          type="button"
                          onClick={() => toggleDevice(model)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                            active
                              ? 'bg-[#123123] border-[#123123] text-[#e7f991]'
                              : 'bg-white border-[#d6ddd4] text-[#4c544b] hover:border-[#123123]'
                          }`}
                        >
                          {active && <Check className="w-2.5 h-2.5" />}
                          {model}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex gap-2 max-w-xs">
                    <input
                      value={customDevice}
                      onChange={(e) => setCustomDevice(e.target.value)}
                      placeholder="Add another model..."
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addCustomDevice();
                        }
                      }}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-[#d6ddd4] text-xs"
                    />
                    <button
                      type="button"
                      onClick={addCustomDevice}
                      className="px-3 py-1.5 rounded-lg bg-[#eef2ec] text-[#123123] text-xs font-medium"
                    >
                      Add
                    </button>
                  </div>
                </div>

                {/* Model × Color Visual Photo Studio */}
                <DeviceImagesField
                  mode="case"
                  devices={form.compatibility}
                  variants={form.variants}
                  deviceImages={form.deviceImages}
                  defaultImage={form.gallery?.[0] || form.variants?.[0]?.gallery?.[0] || ''}
                  onChangeDeviceImages={(nextMap) =>
                    setForm((prev) => ({ ...prev, deviceImages: nextMap }))
                  }
                  onChangeVariantDeviceImage={updateVariantDeviceImage}
                />

                {/* Optional Product-Specific Everyday Carry Media */}
                <ProductEverydayCarry productSlug={editingId ? form.slug : ''} />

                <div className="flex flex-wrap gap-5 pt-1">
                  {[
                    { key: 'isBestSeller', label: 'Best Seller' },
                    { key: 'isNewArrival', label: 'New Arrival' },
                    { key: 'isFeatured', label: 'Featured' },
                  ].map((t) => (
                    <label
                      key={t.key}
                      className="inline-flex items-center gap-2 text-xs font-medium text-[#2f362f] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={form[t.key]}
                        onChange={(e) => setForm({ ...form, [t.key]: e.target.checked })}
                        className="accent-[#123123]"
                      />
                      {t.label}
                    </label>
                  ))}
                </div>
              </div>

              </div>

              {/* Pinned Non-Scrolling Footer Buttons */}
              <div className="px-6 py-3.5 border-t border-[#e3e8e1] bg-[#fbfcfa] space-y-2 shrink-0">
                {feedback.text && feedback.type === 'err' && (
                  <p className="text-[11.5px] font-medium text-[#b94a3e] bg-[#b94a3e]/10 px-3 py-1.5 rounded-lg">
                    {feedback.text}
                  </p>
                )}
                <div className="flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-lg border border-[#d6ddd4] bg-white text-xs font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-2 rounded-lg bg-[#123123] hover:bg-[#1b4733] text-white text-xs font-medium disabled:opacity-60"
                  >
                    {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Publish Product'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
