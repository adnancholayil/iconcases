'use client';

import { useState, useEffect } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Home,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  createAddress,
  deleteAddress,
  lookupPincode,
  setDefaultAddress,
  updateAddress,
} from '@/lib/api';
import CustomSelect from '@/components/ui/CustomSelect';

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

const cleanTenDigits = (val) => {
  let d = String(val || '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return d.slice(0, 10);
};

export default function AddressBookSection({
  addresses,
  setAddresses,
  user,
  showToast,
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [pinLoading, setPinLoading] = useState(false);
  const [pinMeta, setPinMeta] = useState(null);

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    postalCode: '',
    city: '',
    state: 'Kerala',
    address: '',
    landmark: '',
    addressType: 'Home',
    isDefault: false,
  });

  useEffect(() => {
    if (!modalOpen || form.postalCode.length !== 6) {
      setPinMeta(null);
      return;
    }
    let cancelled = false;
    setPinLoading(true);
    lookupPincode(form.postalCode)
      .then((res) => {
        if (cancelled) return;
        const data = res?.data;
        if (!data) return;
        setPinMeta(data);
        setForm((prev) => ({
          ...prev,
          city: data.city || prev.city,
          state: data.state || prev.state,
        }));
      })
      .catch(() => {
        if (!cancelled) setPinMeta(null);
      })
      .finally(() => {
        if (!cancelled) setPinLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [modalOpen, form.postalCode]);

  const openNew = () => {
    setEditingId('');
    setError('');
    setPinMeta(null);
    setForm({
      fullName: user?.name || '',
      phone: cleanTenDigits(user?.phone || ''),
      email: user?.email || '',
      postalCode: '',
      city: '',
      state: 'Kerala',
      address: '',
      landmark: '',
      addressType: 'Home',
      isDefault: addresses.length === 0,
    });
    setModalOpen(true);
  };

  const openEdit = (addr) => {
    setEditingId(addr._id);
    setError('');
    setPinMeta(null);
    setForm({
      fullName: addr.fullName || '',
      phone: cleanTenDigits(addr.phone || ''),
      email: addr.email || '',
      postalCode: String(addr.postalCode || '').replace(/\D/g, '').slice(0, 6),
      city: addr.city || '',
      state: addr.state || 'Kerala',
      address: addr.address || '',
      landmark: addr.landmark || '',
      addressType: addr.addressType === 'Work' ? 'Work' : 'Home',
      isDefault: Boolean(addr.isDefault),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const res = editingId
        ? await updateAddress(editingId, form)
        : await createAddress(form);
      setAddresses(res.data || []);
      setModalOpen(false);
      showToast(editingId ? 'Address updated' : 'Address saved');
    } catch (err) {
      setError(err.message || 'Could not save address.');
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefault = async (id) => {
    try {
      const res = await setDefaultAddress(id);
      setAddresses(res.data || []);
      showToast('Default address updated');
    } catch (err) {
      showToast(err.message || 'Could not update default', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await deleteAddress(id);
      setAddresses(res.data || []);
      showToast('Address removed');
    } catch (err) {
      showToast(err.message || 'Could not remove address', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#646d63]">
          Your default address is automatically selected at checkout.
        </p>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-forest hover:bg-forest-light text-white text-xs font-medium transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          Add new address
        </button>
      </div>

      {addresses.length === 0 ? (
        <div className="rounded-[20px] bg-surface-soft border border-surface-border p-12 text-center">
          <MapPin className="w-8 h-8 text-[#6b6e6a] mx-auto mb-3 stroke-[1.5]" />
          <p className="font-serif text-[28px] text-[#111311] mb-1">
            No saved addresses yet
          </p>
          <p className="text-sm text-[#6b6e6a] mb-6">
            Add your delivery address once for effortless one-tap checkout.
          </p>
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-forest text-white text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            Add Address
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr) => (
            <div
              key={addr._id}
              className={`rounded-[18px] border p-5 flex flex-col justify-between bg-white ${
                addr.isDefault ? 'border-forest ring-1 ring-forest/15' : 'border-surface-border'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="text-sm font-semibold text-[#111311]">
                    {addr.fullName}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-surface-card text-[10px] font-semibold uppercase tracking-wider text-[#555e55]">
                    {addr.addressType || 'Home'}
                  </span>
                  {addr.isDefault && (
                    <span className="px-2 py-0.5 rounded-full bg-forest text-limepill text-[10px] font-semibold uppercase tracking-wider">
                      Default
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#4b544a] leading-relaxed">
                  {addr.address}
                  {addr.landmark ? `, ${addr.landmark}` : ''}
                </p>
                <p className="text-xs text-[#4b544a]">
                  {addr.city}, {addr.state} — <strong>{addr.postalCode}</strong>
                </p>
                <p className="mt-1.5 text-xs font-mono font-medium text-[#1b241c]">
                  {addr.phone}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#eef1ec] flex flex-wrap items-center gap-4 text-[11.5px] font-medium">
                {!addr.isDefault && (
                  <button
                    type="button"
                    onClick={() => handleSetDefault(addr._id)}
                    className="text-forest hover:underline"
                  >
                    Set as default
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openEdit(addr)}
                  className="inline-flex items-center gap-1 text-[#4c554b] hover:text-forest"
                >
                  <Pencil className="w-3 h-3" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(addr._id)}
                  className="inline-flex items-center gap-1 text-[#7b4640] hover:text-badge-sale"
                >
                  <Trash2 className="w-3 h-3" />
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Address Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[96] flex items-end sm:items-center justify-center p-0 sm:p-5"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="absolute inset-0 bg-[#0b1a12]/60 backdrop-blur-[3px]"
            onClick={() => setModalOpen(false)}
          />
          <form
            onSubmit={handleSave}
            className="relative w-full sm:max-w-[500px] max-h-[90vh] bg-white rounded-t-[24px] sm:rounded-[24px] shadow-2xl flex flex-col overflow-hidden animate-modal-in pb-safe sm:pb-0"
          >
            <div className="px-6 py-4 border-b border-[#edf0eb] flex items-center justify-between shrink-0">
              <h2 className="font-serif text-[26px] leading-none text-[#111311]">
                {editingId ? 'Edit address' : 'Add new address'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full bg-surface-card flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-4">
              {error && (
                <div className="px-3.5 py-2.5 rounded-xl bg-badge-sale/10 text-badge-sale text-xs font-medium">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#2f372f] mb-1">
                    Full Name *
                  </label>
                  <input
                    required
                    value={form.fullName}
                    onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#d6dcd4] text-sm focus:outline-none focus:border-forest"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2f372f] mb-1">
                    Mobile Number *
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-xs font-semibold text-forest border-r border-[#dde3db] pr-2">
                      +91
                    </span>
                    <input
                      required
                      inputMode="numeric"
                      maxLength={10}
                      value={form.phone}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, phone: cleanTenDigits(e.target.value) }))
                      }
                      className="w-full h-11 pl-[50px] pr-3 rounded-xl border border-[#d6dcd4] text-sm tabular-nums focus:outline-none focus:border-forest"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#2f372f] mb-1">
                    Pincode *
                  </label>
                  <div className="relative">
                    <input
                      required
                      inputMode="numeric"
                      maxLength={6}
                      value={form.postalCode}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          postalCode: e.target.value.replace(/\D/g, '').slice(0, 6),
                        }))
                      }
                      placeholder="676317"
                      className="w-full h-11 pl-3 pr-8 rounded-xl border border-[#d6dcd4] text-sm tabular-nums focus:outline-none focus:border-forest"
                    />
                    {pinLoading && (
                      <Loader2 className="w-3.5 h-3.5 text-forest animate-spin absolute right-2.5 top-1/2 -translate-y-1/2" />
                    )}
                    {!pinLoading && pinMeta && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-forest absolute right-2.5 top-1/2 -translate-y-1/2" />
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2f372f] mb-1">
                    City *
                  </label>
                  <input
                    required
                    value={form.city}
                    onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                    className="w-full h-11 px-3 rounded-xl border border-[#d6dcd4] text-sm focus:outline-none focus:border-forest"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-xs font-medium text-[#2f372f] mb-1">
                    State *
                  </label>
                  <CustomSelect
                    value={form.state}
                    onChange={(val) => setForm((p) => ({ ...p, state: val }))}
                    options={
                      !INDIAN_STATES.includes(form.state) && form.state
                        ? [form.state, ...INDIAN_STATES]
                        : INDIAN_STATES
                    }
                    searchable
                    align="right"
                    ariaLabel="Select state"
                  />
                </div>
              </div>

              {pinMeta?.areas?.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {pinMeta.areas.map((area) => (
                    <button
                      key={area}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, landmark: area }))}
                      className="px-2.5 py-1 rounded-full bg-[#f4f8f2] border border-[#cdd8c9] hover:border-forest text-[11px] font-medium text-[#354035]"
                    >
                      {area}
                    </button>
                  ))}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#2f372f] mb-1">
                  Flat / House No., Building, Road *
                </label>
                <input
                  required
                  value={form.address}
                  onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#d6dcd4] text-sm focus:outline-none focus:border-forest"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#2f372f] mb-1">
                    Area / Landmark (Optional)
                  </label>
                  <input
                    value={form.landmark}
                    onChange={(e) => setForm((p) => ({ ...p, landmark: e.target.value }))}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#d6dcd4] text-sm focus:outline-none focus:border-forest"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#2f372f] mb-1">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    className="w-full h-11 px-3.5 rounded-xl border border-[#d6dcd4] text-sm focus:outline-none focus:border-forest"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2">
                  {[
                    { label: 'Home', icon: Home },
                    { label: 'Work', icon: Briefcase },
                  ].map(({ label, icon: Icon }) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, addressType: label }))}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border ${
                        form.addressType === label
                          ? 'border-forest bg-forest/10 text-forest'
                          : 'border-[#d6dcd4] text-[#555e55]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {label}
                    </button>
                  ))}
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-[#3b443b] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isDefault}
                    onChange={(e) => setForm((p) => ({ ...p, isDefault: e.target.checked }))}
                    className="accent-[#123123]"
                  />
                  Set as default
                </label>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#edf0eb] flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-5 py-2.5 rounded-full border border-[#d6dcd4] text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-full bg-forest hover:bg-forest-light text-white text-xs font-medium disabled:opacity-60"
              >
                {saving ? 'Saving...' : 'Save Address'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
