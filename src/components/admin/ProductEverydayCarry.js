'use client';

import { useEffect, useState, useRef } from 'react';
import { Film, Image as ImageIcon, Plus, Trash2, Upload, Loader2 } from 'lucide-react';
import CustomSelect from '@/components/ui/CustomSelect';
import { adminFetch, uploadAdminVideo } from '@/lib/adminApi';
import { parseVideoEmbed } from '@/lib/media';

/**
 * Optional product-specific "Seen in everyday carry" media manager
 * embedded inside the Admin Mobile Cases & Accessories edit modals.
 */
export default function ProductEverydayCarry({ productSlug }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState({
    type: 'image',
    url: '',
    caption: '',
    authorHandle: '@iconstudio',
    platform: 'Instagram',
  });
  const fileRef = useRef(null);
  const videoFileRef = useRef(null);

  const load = async () => {
    if (!productSlug) return;
    setLoading(true);
    try {
      const res = await adminFetch('/media');
      const all = res.data || [];
      setItems(all.filter((m) => (m.productSlug || '').toLowerCase() === productSlug.toLowerCase()));
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productSlug]);

  const handleUploadPhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setError('Image must be under 10 MB.');
      return;
    }
    setUploading(true);
    setError('');
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const res = await adminFetch('/upload', {
        method: 'POST',
        body: { dataUrl, filename: file.name },
      });
      const uploadedUrl = res.data?.url || res.url;
      if (uploadedUrl) {
        setDraft((d) => ({ ...d, type: 'image', url: uploadedUrl }));
      }
    } catch (err) {
      setError(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleUploadVideo = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 40 * 1024 * 1024) {
      setError('Video must be under 40 MB.');
      return;
    }
    setUploading(true);
    setError('');
    try {
      const uploadedUrl = await uploadAdminVideo(file);
      if (uploadedUrl) {
        setDraft((d) => ({ ...d, type: 'video', url: uploadedUrl }));
      }
    } catch (err) {
      setError(err.message || 'Video upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleAdd = async () => {
    if (!draft.url.trim()) {
      setError('Upload a photo or paste an image/video URL first.');
      return;
    }
    setError('');
    setAdding(true);
    try {
      await adminFetch('/media', {
        method: 'POST',
        body: {
          ...draft,
          url: draft.url.trim(),
          productSlug: productSlug.toLowerCase(),
          isActive: true,
        },
      });
      setDraft({
        type: 'image',
        url: '',
        caption: '',
        authorHandle: '@iconstudio',
        platform: 'Instagram',
      });
      await load();
    } catch (err) {
      setError(err.message || 'Could not add media.');
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await adminFetch(`/media/${id}`, { method: 'DELETE' });
      setItems((prev) => prev.filter((m) => m._id !== id));
    } catch (err) {
      setError(err.message || 'Could not delete item.');
    }
  };

  if (!productSlug) {
    return (
      <div className="pt-4 border-t border-[#eaede8]">
        <p className="text-[10.5px] uppercase tracking-[0.16em] text-[#6d7a6c] font-semibold mb-1">
          Seen in Everyday Carry (Optional)
        </p>
        <p className="text-xs text-[#768075]">
          Save this product first, then edit it anytime to attach product-specific lifestyle photos or videos.
        </p>
      </div>
    );
  }

  return (
    <div className="pt-4 border-t border-[#eaede8] space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[10.5px] uppercase tracking-[0.16em] text-[#6d7a6c] font-semibold">
            Seen in Everyday Carry (Optional)
          </p>
          <p className="text-[11px] text-[#747e73] mt-0.5">
            Only shown on this product page. Leave empty to hide the section.
          </p>
        </div>
        <span className="text-[11px] font-semibold text-[#123123] bg-[#eef3ec] px-2.5 py-0.5 rounded-full">
          {items.length} added
        </span>
      </div>

      {/* Existing product-specific media */}
      {loading ? (
        <p className="text-xs text-[#7c857b]">Loading media...</p>
      ) : items.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {items.map((m) => {
            const parsed = m.type === 'video' ? parseVideoEmbed(m.streamUrl || m.url) : null;
            const thumb =
              m.thumbnail ||
              (m.type === 'video' ? parsed?.thumbnail : m.url) ||
              '/uploads/brand-showcase.webp';
            return (
              <div
                key={m._id}
                className="relative group rounded-xl overflow-hidden border border-[#e0e6dd] bg-[#f4f6f3] aspect-[4/5]"
              >
                {m.type === 'video' && parsed?.kind === 'native' ? (
                  <video
                    src={parsed.src}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img src={thumb} alt={m.caption || 'Carry media'} className="w-full h-full object-cover" />
                )}
                {m.type === 'video' && (
                  <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/65 text-white text-[9px] font-semibold inline-flex items-center gap-0.5">
                    <Film className="w-2.5 h-2.5" /> Video
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(m._id)}
                  aria-label="Remove media"
                  className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center opacity-90 hover:opacity-100"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
                <p className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/70 to-transparent px-2 py-1.5 text-[10px] text-white truncate">
                  {m.caption || m.authorHandle}
                </p>
              </div>
            );
          })}
        </div>
      ) : null}

      {/* Quick Add Row */}
      <div className="rounded-xl border border-[#e0e6dd] bg-[#f8faf7] p-3 space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDraft((d) => ({ ...d, type: 'image' }))}
            className={`px-3 py-1 rounded-full text-[11px] font-medium inline-flex items-center gap-1 border ${
              draft.type === 'image'
                ? 'bg-[#123123] text-white border-[#123123]'
                : 'bg-white text-[#4b544a] border-[#d6ddd4]'
            }`}
          >
            <ImageIcon className="w-3 h-3" /> Photo
          </button>
          <button
            type="button"
            onClick={() => setDraft((d) => ({ ...d, type: 'video' }))}
            className={`px-3 py-1 rounded-full text-[11px] font-medium inline-flex items-center gap-1 border ${
              draft.type === 'video'
                ? 'bg-[#123123] text-white border-[#123123]'
                : 'bg-white text-[#4b544a] border-[#d6ddd4]'
            }`}
          >
            <Film className="w-3 h-3" /> Video
          </button>

          {draft.type === 'image' ? (
            <>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleUploadPhoto}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                className="px-3 py-1 rounded-full bg-white border border-[#cdd5ca] hover:border-[#123123] text-[11px] font-medium text-[#123123] inline-flex items-center gap-1"
              >
                {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
                {uploading ? 'Uploading...' : 'Upload Photo'}
              </button>
            </>
          ) : (
            <>
              <input
                ref={videoFileRef}
                type="file"
                accept="video/mp4,video/webm,video/quicktime,video/ogg"
                onChange={handleUploadVideo}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => videoFileRef.current?.click()}
                className="px-3 py-1 rounded-full bg-white border border-[#cdd5ca] hover:border-[#123123] text-[11px] font-medium text-[#123123] inline-flex items-center gap-1"
              >
                {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
                {uploading ? 'Uploading...' : 'Upload Video (MP4/WebM)'}
              </button>
            </>
          )}
        </div>

        <input
          value={draft.url}
          onChange={(e) => setDraft((d) => ({ ...d, url: e.target.value }))}
          placeholder={
            draft.type === 'video'
              ? 'Upload MP4/WebM above, or paste YouTube Shorts / Instagram Reel link...'
              : 'Uploaded image path or paste image URL...'
          }
          className="w-full h-9 px-3 rounded-lg border border-[#d6ddd4] bg-white text-xs focus:outline-none focus:border-[#123123]"
        />
        {draft.type === 'video' && (
          <p className="text-[10.5px] text-[#6d776c]">
            Tip: Upload an MP4/WebM, or paste a public Instagram Reel / YouTube Shorts link — all autoplay silently in a loop on cards and play with sound when opened.
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input
            value={draft.authorHandle}
            onChange={(e) => setDraft((d) => ({ ...d, authorHandle: e.target.value }))}
            placeholder="@handle"
            className="h-9 px-3 rounded-lg border border-[#d6ddd4] bg-white text-xs focus:outline-none focus:border-[#123123]"
          />
          <CustomSelect
            variant="compact"
            value={draft.platform}
            onChange={(val) => setDraft((d) => ({ ...d, platform: val }))}
            options={['Instagram', 'YouTube', 'Customer', 'Studio']}
            ariaLabel="Platform"
          />
          <input
            value={draft.caption}
            onChange={(e) => setDraft((d) => ({ ...d, caption: e.target.value }))}
            placeholder="Short caption..."
            className="h-9 px-3 rounded-lg border border-[#d6ddd4] bg-white text-xs focus:outline-none focus:border-[#123123]"
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] text-rose-600">{error}</span>
          <button
            type="button"
            disabled={adding || uploading}
            onClick={handleAdd}
            className="px-4 h-8 rounded-full bg-[#123123] hover:bg-[#1b4733] text-white text-[11px] font-medium inline-flex items-center gap-1 disabled:opacity-60"
          >
            <Plus className="w-3 h-3" />
            {adding ? 'Adding...' : 'Add to Product'}
          </button>
        </div>
      </div>
    </div>
  );
}
