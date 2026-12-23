'use client';

import { useRef, useState } from 'react';
import {
  Upload,
  X,
  Loader2,
  Smartphone,
  AlertCircle,
  Link2,
  Check,
} from 'lucide-react';
import { uploadAdminImage } from '@/lib/adminApi';

export default function DeviceImagesField({
  mode = 'case', // 'case' | 'accessory'
  devices = [],
  variants = [],
  deviceImages = {},
  defaultImage = '',
  onChangeDeviceImages,
  onChangeVariantDeviceImage,
}) {
  const fileRefs = useRef({});
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [uploadingKey, setUploadingKey] = useState('');
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [error, setError] = useState('');

  if (!Array.isArray(devices) || devices.length === 0) {
    return null;
  }

  const safeIdx = Math.min(selectedIdx, devices.length - 1);
  const activeModel = devices[safeIdx];
  const namedVariants = (variants || [])
    .map((v, idx) => ({ ...v, _idx: idx }))
    .filter((v) => v && v.name && v.name.trim());
  const hasVariants = namedVariants.length > 0;

  const countCustomForModel = (model) => {
    let n = 0;
    if (deviceImages?.[model]) n += 1;
    namedVariants.forEach((v) => {
      if (v.deviceImages?.[model]) n += 1;
    });
    return n;
  };

  const setModelImage = (model, url) => {
    const next = { ...(deviceImages || {}) };
    if (url && String(url).trim()) {
      next[model] = String(url).trim();
    } else {
      delete next[model];
    }
    onChangeDeviceImages?.(next);
  };

  const triggerUpload = async (key, onDone, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setUploadingKey(key);
    try {
      const url = await uploadAdminImage(file);
      onDone(url);
    } catch (err) {
      setError(err.message || 'Image upload failed. Please try again.');
    } finally {
      setUploadingKey('');
    }
  };

  const isAccessory = mode === 'accessory';
  const totalCustom = devices.reduce((sum, m) => sum + countCustomForModel(m), 0);

  return (
    <div className="rounded-2xl border border-[#dce3da] bg-[#f8faf7] p-4 space-y-3.5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-xs font-semibold text-[#123123]">
            {isAccessory
              ? 'Photos by Size / Edition'
              : 'Photos by Phone Model & Color'}
          </h3>
          <p className="text-[11px] text-[#6d766c] mt-0.5">
            {hasVariants
              ? `Pick a ${isAccessory ? 'size' : 'phone model'} below, then upload a matching photo for each color. Blank slots automatically use the color's default photo.`
              : `Pick a ${isAccessory ? 'size' : 'phone model'} below to upload its specific photo. Blank slots use the default product photo.`}
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-white border border-[#d6ddd4] text-[10.5px] font-semibold text-[#123123] tabular-nums shrink-0">
          {totalCustom} custom
        </span>
      </div>

      {/* Step 1: Clean Horizontal Model Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {devices.map((model, idx) => {
          const active = idx === safeIdx;
          const count = countCustomForModel(model);
          return (
            <button
              key={model}
              type="button"
              onClick={() => {
                setSelectedIdx(idx);
                setError('');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11.5px] font-medium border transition-colors ${
                active
                  ? 'bg-[#123123] text-white border-[#123123] shadow-sm'
                  : 'bg-white text-[#354035] border-[#d6ddd4] hover:border-[#123123]'
              }`}
            >
              <span>{model}</span>
              {count > 0 && (
                <span
                  className={`inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full text-[9.5px] font-bold ${
                    active
                      ? 'bg-[#e7f991] text-[#123123]'
                      : 'bg-[#e8f0e6] text-[#123123]'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {error && (
        <p
          role="alert"
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#b94a3e]/10 border border-[#b94a3e]/20 text-[11px] font-medium text-[#9c372d]"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}

      {/* Step 2: Clean Visual Photo Cards for the Selected Model */}
      <div className="rounded-xl bg-white border border-[#e3e8e1] p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11.5px] font-semibold text-[#111311]">
            {activeModel}
          </p>
          <button
            type="button"
            onClick={() => setShowLinkInput((v) => !v)}
            className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[#647063] hover:text-[#123123]"
          >
            <Link2 className="w-3 h-3" />
            {showLinkInput ? 'Hide links' : 'Paste link'}
          </button>
        </div>

        {hasVariants ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
            {namedVariants.map((variant) => {
              const key = `${activeModel}::v${variant._idx}`;
              const customUrl = variant.deviceImages?.[activeModel] || '';
              const fallbackUrl =
                deviceImages?.[activeModel] ||
                variant.gallery?.[0] ||
                variant.image ||
                defaultImage ||
                '';
              const displayUrl = customUrl || fallbackUrl;
              const busy = uploadingKey === key;

              return (
                <div
                  key={key}
                  className={`rounded-xl border p-2 flex flex-col gap-2 transition-colors ${
                    customUrl
                      ? 'border-[#123123]/40 bg-[#f6f9f4]'
                      : 'border-[#e5eae3] bg-[#fafbf9]'
                  }`}
                >
                  {/* Visual Preview */}
                  <div className="relative aspect-square rounded-lg bg-[#f4f4f4] overflow-hidden flex items-center justify-center p-2">
                    {displayUrl ? (
                      <img
                        src={displayUrl}
                        alt={`${activeModel} ${variant.name}`}
                        className={`w-full h-full object-contain transition-opacity ${
                          customUrl ? 'opacity-100' : 'opacity-45'
                        }`}
                      />
                    ) : (
                      <Smartphone className="w-6 h-6 text-[#a4ada3]" />
                    )}

                    {/* Status Pill */}
                    <span
                      className={`absolute top-1.5 left-1.5 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-semibold ${
                        customUrl
                          ? 'bg-[#123123] text-[#e7f991]'
                          : 'bg-white/90 text-[#6c756b]'
                      }`}
                    >
                      {customUrl && <Check className="w-2.5 h-2.5" />}
                      {customUrl ? 'Custom' : 'Default'}
                    </span>

                    {/* Reset button */}
                    {customUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          onChangeVariantDeviceImage?.(variant._idx, activeModel, '')
                        }
                        title="Reset to default color photo"
                        className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-white/95 hover:bg-[#b94a3e] text-[#555] hover:text-white flex items-center justify-center shadow-sm transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  {/* Color Name */}
                  <div className="flex items-center gap-1.5 min-w-0 px-0.5">
                    <span
                      className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: variant.colorHex || '#123123' }}
                    />
                    <span className="text-[11px] font-medium text-[#1e261f] truncate">
                      {variant.name}
                    </span>
                  </div>

                  {/* Upload Action */}
                  <input
                    ref={(el) => {
                      fileRefs.current[key] = el;
                    }}
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      triggerUpload(
                        key,
                        (url) =>
                          onChangeVariantDeviceImage?.(variant._idx, activeModel, url),
                        e
                      )
                    }
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => fileRefs.current[key]?.click()}
                    className={`w-full h-7 rounded-lg text-[10.5px] font-semibold inline-flex items-center justify-center gap-1 transition-colors disabled:opacity-60 ${
                      customUrl
                        ? 'bg-white border border-[#123123]/30 text-[#123123] hover:bg-[#123123] hover:text-white'
                        : 'bg-[#123123] hover:bg-[#1b4733] text-white'
                    }`}
                  >
                    {busy ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Upload className="w-3 h-3" />
                    )}
                    {customUrl ? 'Change' : 'Upload'}
                  </button>

                  {showLinkInput && (
                    <input
                      type="text"
                      value={customUrl}
                      onChange={(e) =>
                        onChangeVariantDeviceImage?.(
                          variant._idx,
                          activeModel,
                          e.target.value
                        )
                      }
                      placeholder="https:// or /uploads/..."
                      className="w-full h-7 px-2 rounded-md border border-[#d6ddd4] bg-white text-[10px] focus:outline-none focus:border-[#123123]"
                    />
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          /* Single Photo Card when no color variants are added yet */
          (() => {
            const key = `${activeModel}::base`;
            const customUrl = deviceImages?.[activeModel] || '';
            const displayUrl = customUrl || defaultImage || '';
            const busy = uploadingKey === key;
            return (
              <div className="flex flex-col sm:flex-row sm:items-center gap-3.5">
                <div className="relative w-24 h-24 rounded-xl bg-[#f4f4f4] border border-[#e3e8e1] overflow-hidden flex items-center justify-center p-2 shrink-0">
                  {displayUrl ? (
                    <img
                      src={displayUrl}
                      alt={activeModel}
                      className={`w-full h-full object-contain ${
                        customUrl ? 'opacity-100' : 'opacity-45'
                      }`}
                    />
                  ) : (
                    <Smartphone className="w-6 h-6 text-[#a4ada3]" />
                  )}
                  {customUrl && (
                    <button
                      type="button"
                      onClick={() => setModelImage(activeModel, '')}
                      title="Reset to default photo"
                      className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-white hover:bg-[#b94a3e] text-[#555] hover:text-white flex items-center justify-center shadow-sm"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <p className="text-xs text-[#545e53]">
                    {customUrl
                      ? `Custom photo assigned for ${activeModel}.`
                      : `Using the default product photo for ${activeModel}.`}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={(el) => {
                        fileRefs.current[key] = el;
                      }}
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        triggerUpload(
                          key,
                          (url) => setModelImage(activeModel, url),
                          e
                        )
                      }
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => fileRefs.current[key]?.click()}
                      className="inline-flex items-center gap-1.5 px-4 h-8 rounded-lg bg-[#123123] hover:bg-[#1b4733] text-white text-xs font-medium disabled:opacity-60"
                    >
                      {busy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      {customUrl ? 'Change Photo' : 'Upload Photo'}
                    </button>
                    {showLinkInput && (
                      <input
                        type="text"
                        value={customUrl}
                        onChange={(e) => setModelImage(activeModel, e.target.value)}
                        placeholder="Paste image URL..."
                        className="flex-1 min-w-[180px] h-8 px-2.5 rounded-lg border border-[#d6ddd4] text-xs focus:outline-none focus:border-[#123123]"
                      />
                    )}
                  </div>
                </div>
              </div>
            );
          })()
        )}
      </div>
    </div>
  );
}
