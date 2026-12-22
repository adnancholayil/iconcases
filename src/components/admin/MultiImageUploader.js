'use client';

import { useState, useRef } from 'react';
import { Upload, X, Star, Link2 } from 'lucide-react';
import { uploadAdminImage } from '@/lib/adminApi';

export default function MultiImageUploader({
  label = 'Images',
  images = [],
  onChange,
  hint = 'Upload one or multiple photos (PNG, JPG, WebP, AVIF, SVG · max 10 MB each). First image is the main cover.',
  compact = false,
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [showUrl, setShowUrl] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const inputRef = useRef(null);

  const handleFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setError('');
    setUploading(true);
    try {
      const uploadedUrls = [];
      for (const file of files) {
        if (file.size > 10 * 1024 * 1024) {
          throw new Error(`"${file.name}" is larger than 10 MB.`);
        }
        const url = await uploadAdminImage(file);
        uploadedUrls.push(url);
      }
      onChange((prevList) => {
        const base = Array.isArray(prevList) ? prevList : images;
        return [...base, ...uploadedUrls];
      });
    } catch (err) {
      setError(err.message || 'Image upload failed. Please try again.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleAddUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    onChange((prevList) => {
      const base = Array.isArray(prevList) ? prevList : images;
      return [...base, trimmed];
    });
    setUrlInput('');
    setShowUrl(false);
  };

  const removeAt = (idx) => {
    onChange((prevList) => {
      const base = Array.isArray(prevList) ? prevList : images;
      return base.filter((_, i) => i !== idx);
    });
  };

  const makeMain = (idx) => {
    if (idx === 0) return;
    onChange((prevList) => {
      const base = Array.isArray(prevList) ? prevList : images;
      const picked = base[idx];
      if (!picked) return base;
      return [picked, ...base.filter((_, i) => i !== idx)];
    });
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-medium text-[#2f362f]">
          {label}{' '}
          <span className="text-[#7c857b] font-normal">({images.length})</span>
        </label>
        <button
          type="button"
          onClick={() => setShowUrl((v) => !v)}
          className="inline-flex items-center gap-1 text-[11px] text-[#5e6a5d] hover:text-[#123123]"
        >
          <Link2 className="w-3 h-3" />
          {showUrl ? 'Hide URL' : 'Paste URL'}
        </button>
      </div>

      {/* Dedicated hidden file input per uploader instance */}
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp,image/avif,image/gif,image/svg+xml"
        onChange={handleFiles}
        disabled={uploading}
        className="sr-only"
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className={`w-full flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#b8c4b5] bg-[#f7f9f6] hover:bg-[#eef3ec] hover:border-[#123123] transition-colors disabled:opacity-60 ${
          compact ? 'px-3 py-2.5' : 'px-4 py-4'
        }`}
      >
        <Upload className="w-4 h-4 text-[#123123] shrink-0" />
        <span className="text-xs font-medium text-[#123123]">
          {uploading
            ? 'Uploading image(s)...'
            : compact
            ? 'Upload photo(s)'
            : 'Click to upload product photo(s)'}
        </span>
      </button>

      {hint && !compact && (
        <p className="text-[11px] text-[#7c857b]">{hint}</p>
      )}

      {showUrl && (
        <div className="flex gap-2">
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="/images/... or https://..."
            className="flex-1 px-3 py-1.5 rounded-lg border border-[#d6ddd4] bg-white text-xs focus:outline-none focus:border-[#123123]"
          />
          <button
            type="button"
            onClick={handleAddUrl}
            className="px-3 py-1.5 rounded-lg bg-[#123123] text-white text-xs font-medium shrink-0"
          >
            Add
          </button>
        </div>
      )}

      {error && (
        <p className="text-[11px] font-medium text-[#b94a3e] bg-[#b94a3e]/10 px-3 py-1.5 rounded-lg">
          {error}
        </p>
      )}

      {/* Uploaded Image Thumbnails */}
      {images.length > 0 && (
        <div
          className={`grid gap-2.5 ${
            compact ? 'grid-cols-4 sm:grid-cols-6' : 'grid-cols-3 sm:grid-cols-5'
          }`}
        >
          {images.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className={`group relative aspect-square rounded-xl border bg-[#f4f6f3] p-1 overflow-hidden ${
                idx === 0
                  ? 'border-[#123123] ring-1 ring-[#123123]'
                  : 'border-[#d6ddd4]'
              }`}
            >
              <img
                src={url}
                alt={`Uploaded ${idx + 1}`}
                className="w-full h-full object-contain rounded-lg"
              />

              {idx === 0 ? (
                <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-[#123123] text-[#e7f991] text-[9px] font-semibold">
                  Main
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => makeMain(idx)}
                  title="Set as main cover image"
                  className="absolute bottom-1 left-1 w-5 h-5 rounded bg-white/90 hover:bg-[#123123] text-[#123123] hover:text-[#e7f991] flex items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Star className="w-2.5 h-2.5" />
                </button>
              )}

              <button
                type="button"
                onClick={() => removeAt(idx)}
                title="Remove image"
                aria-label="Remove image"
                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-white/95 hover:bg-[#b94a3e] text-[#333] hover:text-white flex items-center justify-center shadow-sm transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
