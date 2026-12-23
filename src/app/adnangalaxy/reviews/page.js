'use client';

import { useEffect, useState, useRef } from 'react';
import {
  Plus,
  Trash2,
  Star,
  Video,
  Image as ImageIcon,
  Eye,
  EyeOff,
  X,
  Play,
  Upload,
  Loader2,
} from 'lucide-react';
import AdminShell from '@/components/admin/AdminShell';
import CustomSelect from '@/components/ui/CustomSelect';
import MultiImageUploader from '@/components/admin/MultiImageUploader';
import { adminFetch, uploadAdminVideo } from '@/lib/adminApi';
import { parseVideoEmbed } from '@/lib/media';
import { formatDate } from '@/lib/format';

export default function AdminReviewsMediaPage() {
  const [tab, setTab] = useState('media'); // 'media' | 'reviews'
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const videoInputRef = useRef(null);

  // Add Media Modal
  const [mediaModal, setMediaModal] = useState(false);
  const [mediaForm, setMediaForm] = useState({
    type: 'video',
    url: '',
    uploadedImages: [],
    thumbnail: '',
    caption: '',
    authorHandle: '@iconstudio',
    platform: 'Instagram',
    productSlug: '',
    order: 0,
  });

  // Add Review Modal
  const [reviewModal, setReviewModal] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    productSlug: '',
    authorName: '',
    rating: 5,
    title: '',
    comment: '',
    deviceModel: 'iPhone 16 Pro',
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [pRes, rRes, mRes] = await Promise.all([
        adminFetch('/products'),
        adminFetch('/reviews'),
        adminFetch('/media'),
      ]);
      setProducts(pRes.data || []);
      setReviews(rRes.data || []);
      setMedia(mRes.data || []);
      if (!reviewForm.productSlug && pRes.data?.[0]?.slug) {
        setReviewForm((f) => ({ ...f, productSlug: pRes.data[0].slug }));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleVideoFileUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 40 * 1024 * 1024) {
      setNotice('Video must be smaller than 40 MB.');
      return;
    }
    setUploadingVideo(true);
    setNotice('');
    try {
      const uploadedUrl = await uploadAdminVideo(file);
      setMediaForm((f) => ({ ...f, type: 'video', url: uploadedUrl }));
      setNotice('Video uploaded — it will autoplay silently in a loop on product cards.');
    } catch (err) {
      setNotice(err.message || 'Video upload failed.');
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleSaveMedia = async (e) => {
    e.preventDefault();
    setNotice('');
    try {
      const finalUrl =
        mediaForm.type === 'image'
          ? mediaForm.uploadedImages[0] || mediaForm.url.trim()
          : mediaForm.url.trim();
      if (!finalUrl) {
        setNotice(
          mediaForm.type === 'image'
            ? 'Please upload an image or enter an image URL.'
            : 'Please enter a valid video URL (YouTube, Vimeo, Instagram Reel, or MP4).'
        );
        return;
      }
      await adminFetch('/media', {
        method: 'POST',
        body: {
          type: mediaForm.type,
          url: finalUrl,
          thumbnail: mediaForm.thumbnail.trim(),
          caption: mediaForm.caption.trim(),
          authorHandle: mediaForm.authorHandle.trim() || '@iconstudio',
          platform: mediaForm.platform,
          productSlug: mediaForm.productSlug,
          order: Number(mediaForm.order) || 0,
        },
      });
      setMediaModal(false);
      setMediaForm({
        type: 'video',
        url: '',
        uploadedImages: [],
        thumbnail: '',
        caption: '',
        authorHandle: '@iconstudio',
        platform: 'Instagram',
        productSlug: '',
        order: 0,
      });
      setNotice('Community media published to product pages.');
      await loadAll();
    } catch (err) {
      setNotice(err.message);
    }
  };

  const toggleMediaActive = async (item) => {
    await adminFetch(`/media/${item._id}`, {
      method: 'PATCH',
      body: { isActive: !item.isActive },
    });
    await loadAll();
  };

  const deleteMedia = async (id) => {
    if (!window.confirm('Delete this social media item?')) return;
    await adminFetch(`/media/${id}`, { method: 'DELETE' });
    setNotice('Media item removed.');
    await loadAll();
  };

  const handleSaveReview = async (e) => {
    e.preventDefault();
    try {
      await adminFetch('/reviews', {
        method: 'POST',
        body: reviewForm,
      });
      setReviewModal(false);
      setReviewForm({
        productSlug: products[0]?.slug || '',
        authorName: '',
        rating: 5,
        title: '',
        comment: '',
        deviceModel: 'iPhone 16 Pro',
      });
      setNotice('Customer review published.');
      await loadAll();
    } catch (err) {
      setNotice(err.message);
    }
  };

  const toggleReviewApproved = async (r) => {
    await adminFetch(`/reviews/${r._id}`, {
      method: 'PATCH',
      body: { isApproved: !r.isApproved },
    });
    await loadAll();
  };

  const deleteReview = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    await adminFetch(`/reviews/${id}`, { method: 'DELETE' });
    setNotice('Review deleted.');
    await loadAll();
  };

  return (
    <AdminShell
      title="Reviews & Social Media"
      subtitle="Upload user photos, link videos (YouTube / Reels / MP4), and moderate product reviews"
      actions={
        <button
          type="button"
          onClick={() => (tab === 'media' ? setMediaModal(true) : setReviewModal(true))}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#123123] hover:bg-[#1b4733] text-white text-xs font-medium"
        >
          <Plus className="w-3.5 h-3.5" />
          {tab === 'media' ? 'Add Photo / Video' : 'Add Review'}
        </button>
      }
    >
      {notice && (
        <div className="mb-4 px-4 py-2.5 rounded-xl bg-[#e7f991]/60 text-[#123123] text-xs font-medium">
          {notice}
        </div>
      )}

      {/* Section Tabs */}
      <div className="flex items-center gap-2 mb-6">
        <button
          type="button"
          onClick={() => setTab('media')}
          className={`px-4 py-2 rounded-full text-xs font-medium transition-colors ${
            tab === 'media'
              ? 'bg-[#123123] text-white'
              : 'bg-white border border-[#dce3da] text-[#4d544c]'
          }`}
        >
          Social Photos & Videos ({media.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('reviews')}
          className={`px-4 py-2 rounded-full text-xs font-medium transition-colors ${
            tab === 'reviews'
              ? 'bg-[#123123] text-white'
              : 'bg-white border border-[#dce3da] text-[#4d544c]'
          }`}
        >
          Customer Reviews ({reviews.length})
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-[#6b736a]">Loading...</p>
      ) : tab === 'media' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {media.map((item) => {
            const isVideo = item.type === 'video';
            const parsed = isVideo ? parseVideoEmbed(item.streamUrl || item.url) : null;
            const thumb =
              item.thumbnail || (isVideo ? parsed?.thumbnail : item.url) || '/uploads/brand-showcase.webp';
            return (
              <div
                key={item._id}
                className={`bg-white rounded-2xl border overflow-hidden flex flex-col ${
                  item.isActive ? 'border-[#e3e8e1]' : 'border-dashed border-[#c7cfc5] opacity-65'
                }`}
              >
                <div className="relative aspect-[4/4.2] bg-[#102419]">
                  {isVideo && parsed?.kind === 'native' ? (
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
                    <img src={thumb} alt={item.caption} className="w-full h-full object-cover" />
                  )}
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/60 text-white text-[10px] font-medium inline-flex items-center gap-1">
                    {isVideo ? <Video className="w-3 h-3" /> : <ImageIcon className="w-3 h-3" />}
                    {item.platform}
                  </span>
                  {isVideo && parsed?.kind !== 'native' && (
                    <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#e7f991] text-[#123123] flex items-center justify-center shadow">
                      <Play className="w-4 h-4 fill-[#123123] ml-0.5" />
                    </span>
                  )}
                </div>
                <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#123123]">{item.authorHandle}</p>
                    <p className="text-[11px] text-[#5e665d] line-clamp-2 mt-0.5">
                      {item.caption || item.url}
                    </p>
                    <p className="text-[10px] text-[#838b82] mt-1">
                      Scope: {item.productSlug ? item.productSlug : 'All Products'}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-[#eef1ec] flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => toggleMediaActive(item)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#123123]"
                    >
                      {item.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      {item.isActive ? 'Visible' : 'Hidden'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteMedia(item._id)}
                      className="p-1.5 rounded-lg text-[#b94a3e] hover:bg-[#b94a3e]/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#e3e8e1] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f7f9f6] text-[#6a7369] uppercase tracking-wider text-[10.5px]">
                <tr>
                  <th className="px-5 py-3">Author</th>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Rating</th>
                  <th className="px-5 py-3">Review</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef1ec]">
                {reviews.map((r) => (
                  <tr key={r._id} className="hover:bg-[#fafbf9]">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#111311]">{r.authorName}</p>
                      <p className="text-[10.5px] text-[#7c857b]">
                        {r.deviceModel} · {formatDate(r.createdAt)}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-[#3b433b] font-medium">{r.productSlug}</td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#123123]">
                        <Star className="w-3.5 h-3.5 fill-[#123123] stroke-[#123123]" />
                        {r.rating}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 max-w-xs">
                      {r.title && <p className="font-medium text-[#111311] truncate">{r.title}</p>}
                      <p className="text-[#5e665d] line-clamp-2">{r.comment}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => toggleReviewApproved(r)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-medium ${
                          r.isApproved
                            ? 'bg-[#e7f991] text-[#123123]'
                            : 'bg-[#eef1ec] text-[#7c857b]'
                        }`}
                      >
                        {r.isApproved ? 'Live' : 'Hidden'}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => deleteReview(r._id)}
                        className="p-2 rounded-lg text-[#b94a3e] hover:bg-[#b94a3e]/10"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADD SOCIAL PHOTO / VIDEO LINK MODAL */}
      {mediaModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMediaModal(false)} />
          <div className="relative w-full max-w-lg max-h-[92vh] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            <div className="px-6 py-4 border-b border-[#e3e8e1] flex items-center justify-between shrink-0">
              <h2 className="font-serif text-[26px] leading-none">Add photo or video</h2>
              <button type="button" onClick={() => setMediaModal(false)} className="p-1.5 rounded-full hover:bg-[#f4f6f3]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveMedia} className="overflow-y-auto p-6 space-y-4">
              <div className="flex rounded-full bg-[#f3f6f2] p-1 border border-[#dce3da]">
                {['video', 'image'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setMediaForm((f) => ({ ...f, type: t }))}
                    className={`flex-1 py-2 rounded-full text-xs font-medium capitalize transition-colors ${
                      mediaForm.type === t ? 'bg-[#123123] text-white' : 'text-[#5b625a]'
                    }`}
                  >
                    {t === 'video' ? 'Video URL / Link' : 'Upload Photo'}
                  </button>
                ))}
              </div>

              {mediaForm.type === 'video' ? (
                <div className="space-y-3">
                  <div>
                    <input
                      ref={videoInputRef}
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime,video/ogg"
                      onChange={handleVideoFileUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingVideo}
                      onClick={() => videoInputRef.current?.click()}
                      className="w-full h-10 rounded-lg border border-dashed border-[#123123]/40 bg-[#f6f9f5] hover:bg-[#edf3ec] text-[#123123] text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                    >
                      {uploadingVideo ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                      {uploadingVideo ? 'Uploading video...' : 'Upload Video File (MP4 / WebM / MOV, max 40 MB)'}
                    </button>
                    <p className="text-[10.5px] text-[#6d776c] mt-1">
                      Upload an MP4/WebM, or paste a public Instagram Reel / YouTube Shorts link — all autoplay silently in a loop on cards and play with sound when opened.
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Or Video URL (YouTube, Shorts, Instagram Reel, Vimeo, or direct .mp4) *
                    </label>
                    <input
                      required
                      type="url"
                      value={mediaForm.url}
                      onChange={(e) => setMediaForm((f) => ({ ...f, url: e.target.value }))}
                      placeholder="https://youtube.com/watch?v=... or https://.../video.mp4"
                      className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Optional Cover Thumbnail URL
                    </label>
                    <input
                      value={mediaForm.thumbnail}
                      onChange={(e) => setMediaForm((f) => ({ ...f, thumbnail: e.target.value }))}
                      placeholder="Auto-fetched for YouTube if left empty"
                      className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-xs"
                    />
                  </div>
                </div>
              ) : (
                <MultiImageUploader
                  label="Upload User / Social Photo"
                  images={mediaForm.uploadedImages}
                  onChange={(updater) =>
                    setMediaForm((f) => ({
                      ...f,
                      uploadedImages:
                        typeof updater === 'function' ? updater(f.uploadedImages) : updater,
                    }))
                  }
                  compact
                />
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Author Handle</label>
                  <input
                    value={mediaForm.authorHandle}
                    onChange={(e) => setMediaForm((f) => ({ ...f, authorHandle: e.target.value }))}
                    placeholder="@arjun.carry"
                    className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Platform</label>
                  <CustomSelect
                    variant="field"
                    value={mediaForm.platform}
                    onChange={(val) => setMediaForm((f) => ({ ...f, platform: val }))}
                    options={['Instagram', 'YouTube', 'Customer', 'Studio']}
                    ariaLabel="Platform"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">
                  Assign To Specific Product <span className="text-[#788277] font-normal">(optional section on PDP)</span>
                </label>
                <CustomSelect
                  variant="field"
                  searchable
                  value={mediaForm.productSlug}
                  onChange={(val) => setMediaForm((f) => ({ ...f, productSlug: val }))}
                  options={[
                    { value: '', label: 'Unassigned (hidden)' },
                    ...products.map((p) => ({ value: p.slug, label: p.name })),
                  ]}
                  ariaLabel="Assign to product"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Caption</label>
                <input
                  value={mediaForm.caption}
                  onChange={(e) => setMediaForm((f) => ({ ...f, caption: e.target.value }))}
                  placeholder="Short caption shown on the gallery card"
                  className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-xs"
                />
              </div>

              <div className="pt-3 border-t border-[#e3e8e1] flex justify-end gap-2">
                <button type="button" onClick={() => setMediaModal(false)} className="px-4 py-2 rounded-lg border border-[#d6ddd4] text-xs">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-[#123123] text-white text-xs font-medium">
                  Publish Media
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD REVIEW MODAL */}
      {reviewModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setReviewModal(false)} />
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#e3e8e1] flex items-center justify-between">
              <h2 className="font-serif text-[26px] leading-none">Add customer review</h2>
              <button type="button" onClick={() => setReviewModal(false)} className="p-1.5 rounded-full hover:bg-[#f4f6f3]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveReview} className="p-6 space-y-3.5">
              <div>
                <label className="block text-xs font-medium mb-1">Product *</label>
                <CustomSelect
                  variant="field"
                  searchable
                  value={reviewForm.productSlug}
                  onChange={(val) => setReviewForm((f) => ({ ...f, productSlug: val }))}
                  options={products.map((p) => ({ value: p.slug, label: p.name }))}
                  ariaLabel="Product"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Customer Name *</label>
                  <input
                    required
                    value={reviewForm.authorName}
                    onChange={(e) => setReviewForm((f) => ({ ...f, authorName: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Rating</label>
                  <CustomSelect
                    variant="field"
                    value={String(reviewForm.rating)}
                    onChange={(val) => setReviewForm((f) => ({ ...f, rating: Number(val) }))}
                    options={[5, 4, 3, 2, 1].map((n) => ({
                      value: String(n),
                      label: `${n} Stars`,
                    }))}
                    ariaLabel="Rating"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Headline</label>
                <input
                  value={reviewForm.title}
                  onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Comment *</label>
                <textarea
                  required
                  rows={3}
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-[#d6ddd4] text-xs"
                />
              </div>
              <div className="pt-3 border-t border-[#e3e8e1] flex justify-end gap-2">
                <button type="button" onClick={() => setReviewModal(false)} className="px-4 py-2 rounded-lg border border-[#d6ddd4] text-xs">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-[#123123] text-white text-xs font-medium">
                  Publish Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
