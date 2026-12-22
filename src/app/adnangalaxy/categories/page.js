'use client';

import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import ImageField from '@/components/admin/ImageField';
import { adminFetch } from '@/lib/adminApi';

const EMPTY_CAT = {
  name: '',
  slug: '',
  eyebrow: 'COLLECTION',
  description: '',
  image: '/images/cases/col-magsafe.svg',
  featured: true,
  order: 1,
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_CAT);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const loadCategories = async () => {
    setLoading(true);
    try {
      const res = await adminFetch('/categories');
      setCategories(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_CAT, order: categories.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (col) => {
    setEditingId(col._id);
    setForm({
      name: col.name || '',
      slug: col.slug || '',
      eyebrow: col.eyebrow || 'COLLECTION',
      description: col.description || '',
      image: col.image || '',
      featured: Boolean(col.featured),
      order: col.order || 0,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await adminFetch(`/categories/${editingId}`, { method: 'PATCH', body: form });
        setNotice('Category updated.');
      } else {
        await adminFetch('/categories', { method: 'POST', body: form });
        setNotice('Category created.');
      }
      setModalOpen(false);
      await loadCategories();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (col) => {
    if (!window.confirm(`Delete category "${col.name}"?`)) return;
    await adminFetch(`/categories/${col._id}`, { method: 'DELETE' });
    setNotice(`Deleted "${col.name}".`);
    await loadCategories();
  };

  return (
    <AdminShell
      title="Categories & Collections"
      subtitle="Featured categories appear in the storefront editorial grid"
      actions={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#123123] hover:bg-[#1b4733] text-white text-xs font-medium"
        >
          <Plus className="w-3.5 h-3.5" />
          New Category
        </button>
      }
    >
      {notice && (
        <div className="mb-4 px-4 py-2.5 rounded-xl bg-[#e7f991]/50 text-[#123123] text-xs font-medium">
          {notice}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-[#6b736a]">Loading categories...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((col) => (
            <div key={col._id} className="bg-white rounded-2xl border border-[#e3e8e1] overflow-hidden flex flex-col">
              <div className="relative h-44 bg-[#eef2ec] overflow-hidden">
                <img src={col.image} alt={col.name} className="w-full h-full object-cover" />
                {col.featured && (
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#e7f991] text-[#123123] text-[10.5px] font-semibold">
                    Featured on Home
                  </span>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10.5px] uppercase tracking-[0.14em] text-[#6d7a6c]">{col.eyebrow}</p>
                    <h3 className="font-serif text-[26px] leading-tight text-[#111311]">{col.name}</h3>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-[#eef2ec] text-[11px] font-medium text-[#123123]">
                    {col.productCount} cases
                  </span>
                </div>
                <p className="text-xs text-[#646d63] mt-2 line-clamp-2 flex-1">{col.description}</p>
                <div className="mt-4 pt-3 border-t border-[#eef1ec] flex items-center justify-between text-xs">
                  <span className="text-[#7c857b]">Order #{col.order} · /{col.slug}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(col)}
                      className="p-1.5 rounded-lg hover:bg-[#eef2ec] text-[#123123]"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(col)}
                      className="p-1.5 rounded-lg hover:bg-[#b94a3e]/10 text-[#b94a3e]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setModalOpen(false)} />
          <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#e3e8e1] flex items-center justify-between">
              <h2 className="font-serif text-[26px] leading-none">
                {editingId ? 'Edit category' : 'New category'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-full hover:bg-[#f4f6f3]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Eyebrow</label>
                  <input
                    value={form.eyebrow}
                    onChange={(e) => setForm({ ...form, eyebrow: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Description *</label>
                <textarea
                  required
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-sm"
                />
              </div>
              <ImageField
                label="Category Banner Image"
                value={form.image}
                onChange={(url) => setForm({ ...form, image: url })}
              />
              <div className="flex items-center justify-between gap-4 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="accent-[#123123]"
                  />
                  Featured on home page
                </label>
                <div className="flex items-center gap-2 text-xs">
                  <span>Order:</span>
                  <input
                    type="number"
                    value={form.order}
                    onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                    className="w-16 px-2 py-1 rounded border border-[#d6ddd4]"
                  />
                </div>
              </div>
              <div className="pt-4 border-t border-[#e3e8e1] flex justify-end gap-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-lg border border-[#d6ddd4] text-xs">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-5 py-2 rounded-lg bg-[#123123] text-white text-xs font-medium">
                  {saving ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
