'use client';

import { useRef, useState } from 'react';
import { Upload, X, Loader2, Smartphone, AlertCircle } from 'lucide-react';
import { uploadAdminImage } from '@/lib/adminApi';

export default function DeviceImagesField({
  devices = [],
  deviceImages = {},
  defaultImage = '',
  onChange,
}) {
  const fileRefs = useRef({});
  const [uploadingModel, setUploadingModel] = useState('');
  const [error, setError] = useState('');

  if (!Array.isArray(devices) || devices.length === 0) {
    return null;
  }

  const assignedCount = devices.filter((m) => Boolean(deviceImages?.[m])).length;

  const setImageForModel = (model, url) => {
    const next = { ...(deviceImages || {}) };
    if (url && String(url).trim()) {
      next[model] = String(url).trim();
    } else {
      delete next[model];
    }
    onChange(next);
  };

  const handleUpload = async (model, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setUploadingModel(model);
    try {
      const url = await uploadAdminImage(file);
      setImageForModel(model, url);
    } catch (err) {
      setError(err.message || `Could not upload image for ${model}.`);
    } finally {
      setUploadingModel('');
    }
  };

  return (
    <div className="rounded-xl border border-[#e0e6dd] bg-[#f8faf7] p-4 space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <h3 className="text-xs font-semibold text-[#123123]">
            Device Case Images (Optional)
          </h3>
          <p className="text-[11px] text-[#6d766c] mt-0.5">
            Upload a specific case photo per phone model. Shown automatically when a customer chooses that device.
          </p>
        </div>
        <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#d6ddd4] text-[10.5px] font-semibold text-[#123123] tabular-nums shrink-0">
          {assignedCount} / {devices.length} custom
        </span>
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {devices.map((model) => {
          const customUrl = deviceImages?.[model] || '';
          const preview = customUrl || defaultImage || '';
          const busy = uploadingModel === model;

          return (
            <div
              key={model}
              className={`rounded-xl border bg-white p-2.5 flex items-center gap-2.5 transition-colors ${
                customUrl ? 'border-[#123123]/35' : 'border-[#e0e6dd]'
              }`}
            >
              {/* Thumbnail */}
              <div className="relative w-12 h-12 rounded-lg bg-[#f4f4f4] border border-[#e6ebe4] overflow-hidden shrink-0 flex items-center justify-center p-1">
                {preview ? (
                  <img
                    src={preview}
                    alt={model}
                    className={`w-full h-full object-contain ${
                      customUrl ? 'opacity-100' : 'opacity-40'
                    }`}
                  />
                ) : (
                  <Smartphone className="w-5 h-5 text-[#9aa399]" />
                )}
                {customUrl && (
                  <span className="absolute bottom-0.5 right-0.5 w-2 h-2 rounded-full bg-[#123123] ring-1 ring-white" />
                )}
              </div>

              {/* Name + Action Row */}
              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <p className="text-[11.5px] font-semibold text-[#111311] truncate">
                    {model}
                  </p>
                  {customUrl && (
                    <button
                      type="button"
                      onClick={() => setImageForModel(model, '')}
                      title={`Reset ${model} to default image`}
                      className="p-0.5 rounded-full text-[#7b847a] hover:text-[#b94a3e] hover:bg-[#b94a3e]/10 shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <input
                    ref={(el) => {
                      fileRefs.current[model] = el;
                    }}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleUpload(model, e)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => fileRefs.current[model]?.click()}
                    className="inline-flex items-center gap-1 px-2.5 h-7 rounded-md bg-[#123123] hover:bg-[#1b4733] text-white text-[10.5px] font-medium shrink-0 disabled:opacity-60"
                  >
                    {busy ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Upload className="w-3 h-3" />
                    )}
                    {customUrl ? 'Replace' : 'Upload'}
                  </button>
                  <input
                    type="text"
                    value={customUrl}
                    onChange={(e) => setImageForModel(model, e.target.value)}
                    placeholder="Default photo"
                    className="flex-1 min-w-0 h-7 px-2 rounded-md border border-[#d6ddd4] text-[10.5px] text-[#353d34] placeholder:text-[#969e95] focus:outline-none focus:border-[#123123]"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
