'use client';

import { useState, useRef } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Instagram,
  Play,
  Star,
  Volume2,
  VolumeX,
  X,
  Youtube,
  Camera,
  Video,
  ImagePlus,
  Loader2,
  SlidersHorizontal,
} from 'lucide-react';
import { submitProductReview, uploadReviewMediaFile } from '@/lib/api';

const MAX_REVIEW_PHOTOS = 4;
const MAX_REVIEW_VIDEOS = 1;
const MAX_REVIEW_VIDEO_SECONDS = 5;

// Convert image in-browser to compressed WebP (max 1280px) before upload for speed
async function convertImageToWebP(file) {
  return new Promise((resolve) => {
    const img = new Image();
    const objUrl = URL.createObjectURL(file);
    img.onload = () => {
      try {
        const maxSide = 1280;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          const ratio = Math.min(maxSide / width, maxSide / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(objUrl);
            if (!blob) return resolve(file);
            const webpFile = new File(
              [blob],
              `${(file.name || 'photo').replace(/\.[^.]+$/, '')}.webp`,
              { type: 'image/webp' }
            );
            resolve(webpFile);
          },
          'image/webp',
          0.8
        );
      } catch {
        URL.revokeObjectURL(objUrl);
        resolve(file);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objUrl);
      resolve(file);
    };
    img.src = objUrl;
  });
}

// Read video duration in browser before uploading so >5s clips are rejected immediately
function getVideoDuration(file) {
  return new Promise((resolve) => {
    const vid = document.createElement('video');
    vid.preload = 'metadata';
    const objUrl = URL.createObjectURL(file);
    vid.onloadedmetadata = () => {
      const d = Number.isFinite(vid.duration) ? vid.duration : 0;
      URL.revokeObjectURL(objUrl);
      resolve(d);
    };
    vid.onerror = () => {
      URL.revokeObjectURL(objUrl);
      resolve(0);
    };
    vid.src = objUrl;
  });
}
import { parseVideoEmbed } from '@/lib/media';
import { formatDate } from '@/lib/format';

function Stars({ rating = 5, size = 'sm', interactive = false, onPick }) {
  const cls = size === 'lg' ? 'w-5 h-5' : size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5';
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => {
        const active = n <= Math.round(rating);
        if (interactive) {
          return (
            <button
              key={n}
              type="button"
              onClick={() => onPick?.(n)}
              aria-label={`Rate ${n} stars`}
              className="p-0.5 transition-transform hover:scale-110"
            >
              <Star
                className={`${cls} ${
                  active ? 'fill-forest stroke-forest' : 'fill-transparent stroke-[#b9c1b8]'
                }`}
              />
            </button>
          );
        }
        return (
          <Star
            key={n}
            className={`${cls} ${
              active ? 'fill-forest stroke-forest' : 'fill-transparent stroke-[#c6ccc5]'
            }`}
          />
        );
      })}
    </span>
  );
}

export default function ProductCommunitySection({
  product,
  initialReviewsData,
  socialMedia = [],
}) {
  const [reviews, setReviews] = useState(initialReviewsData?.reviews || []);
  const [total, setTotal] = useState(initialReviewsData?.total || 0);
  const [average, setAverage] = useState(
    initialReviewsData?.average || product.rating || 4.8
  );
  const [breakdown, setBreakdown] = useState(initialReviewsData?.breakdown || []);

  const [starFilter, setStarFilter] = useState(0); // 0 = all, 'media' = with photo/video
  const [showFilters, setShowFilters] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    authorName: '',
    rating: 5,
    title: '',
    comment: '',
    deviceModel: product.compatibility?.[0] || 'iPhone 16 Pro',
  });
  const [reviewPhotos, setReviewPhotos] = useState([]); // [{ url, sizeBytes }]
  const [reviewVideos, setReviewVideos] = useState([]); // [{ url, duration, sizeBytes }]
  const [mediaBusy, setMediaBusy] = useState(''); // status text while converting/uploading
  const [mediaErr, setMediaErr] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formMsg, setFormMsg] = useState({ type: '', text: '' });

  const cameraPhotoRef = useRef(null);
  const cameraVideoRef = useRef(null);
  const galleryRef = useRef(null);

  const [activeMedia, setActiveMedia] = useState(null);
  const [failedStreams, setFailedStreams] = useState({});

  const handleReviewFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;
    setMediaErr('');

    let photoSlots = MAX_REVIEW_PHOTOS - reviewPhotos.length;
    let videoSlots = MAX_REVIEW_VIDEOS - reviewVideos.length;

    for (const rawFile of files) {
      const isVideo = rawFile.type.startsWith('video/');
      const isImage = rawFile.type.startsWith('image/');
      if (!isVideo && !isImage) {
        setMediaErr('Please choose only photo or video files.');
        continue;
      }

      if (isImage) {
        if (photoSlots <= 0) {
          setMediaErr(`You can add up to ${MAX_REVIEW_PHOTOS} photos per review.`);
          continue;
        }
        setMediaBusy('Converting photo to WebP...');
        try {
          const webpFile = await convertImageToWebP(rawFile);
          const uploaded = await uploadReviewMediaFile(product.slug, webpFile);
          setReviewPhotos((prev) => [...prev, uploaded]);
          photoSlots -= 1;
        } catch (err) {
          setMediaErr(err.message || 'Could not upload photo.');
        } finally {
          setMediaBusy('');
        }
      } else if (isVideo) {
        if (videoSlots <= 0) {
          setMediaErr(`You can attach ${MAX_REVIEW_VIDEOS} short video (max ${MAX_REVIEW_VIDEO_SECONDS}s) per review.`);
          continue;
        }
        setMediaBusy('Checking video length...');
        const duration = await getVideoDuration(rawFile);
        if (duration > MAX_REVIEW_VIDEO_SECONDS + 0.6) {
          setMediaBusy('');
          setMediaErr(
            `Videos must be ${MAX_REVIEW_VIDEO_SECONDS} seconds or shorter (selected: ${duration.toFixed(1)}s).`
          );
          continue;
        }
        setMediaBusy('Compressing 5s video...');
        try {
          const uploaded = await uploadReviewMediaFile(product.slug, rawFile);
          setReviewVideos((prev) => [...prev, uploaded]);
          videoSlots -= 1;
        } catch (err) {
          setMediaErr(err.message || 'Could not upload video.');
        } finally {
          setMediaBusy('');
        }
      }
    }
  };

  const visibleReviews =
    starFilter === 0
      ? reviews
      : starFilter === 'media'
        ? reviews.filter((r) => (r.photos?.length || 0) + (r.videos?.length || 0) > 0)
        : reviews.filter((r) => Math.round(r.rating) === starFilter);

  // Aggregate all customer photos & short videos for the horizontal media strip
  const allReviewMedia = reviews.flatMap((r) => [
    ...(r.videos || []).map((url) => ({
      type: 'video',
      url,
      caption: r.title || r.comment,
      authorHandle: r.authorName,
      id: `${r._id}-v-${url}`,
    })),
    ...(r.photos || []).map((url) => ({
      type: 'image',
      url,
      caption: r.title || r.comment,
      authorHandle: r.authorName,
      id: `${r._id}-p-${url}`,
    })),
  ]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormMsg({ type: '', text: '' });
    try {
      const res = await submitProductReview(product.slug, {
        ...form,
        photos: reviewPhotos.map((p) => p.url),
        videos: reviewVideos.map((v) => v.url),
      });
      const created = res.data;
      const nextReviews = [created, ...reviews];
      const nextTotal = nextReviews.length;
      const nextAvg = Number(
        (nextReviews.reduce((s, r) => s + r.rating, 0) / nextTotal).toFixed(1)
      );
      const nextBreakdown = [5, 4, 3, 2, 1].map((star) => {
        const count = nextReviews.filter((r) => Math.round(r.rating) === star).length;
        return {
          star,
          count,
          percent: nextTotal > 0 ? Math.round((count / nextTotal) * 100) : 0,
        };
      });

      setReviews(nextReviews);
      setTotal(nextTotal);
      setAverage(nextAvg);
      setBreakdown(nextBreakdown);
      setForm({
        authorName: '',
        rating: 5,
        title: '',
        comment: '',
        deviceModel: product.compatibility?.[0] || 'iPhone 16 Pro',
      });
      setReviewPhotos([]);
      setReviewVideos([]);
      setMediaErr('');
      setFormMsg({ type: 'ok', text: 'Thank you — your review is now live.' });
      setShowForm(false);
    } catch (err) {
      setFormMsg({ type: 'err', text: err.message || 'Could not post review.' });
    } finally {
      setSubmitting(false);
    }
  };

  const activeVideoSource =
    activeMedia && activeMedia.type === 'video'
      ? failedStreams[activeMedia._id]
        ? activeMedia.url
        : activeMedia.streamUrl || activeMedia.url
      : '';

  const activeVideoInfo =
    activeMedia && activeMedia.type === 'video'
      ? {
          ...parseVideoEmbed(activeVideoSource, {
            autoplay: true,
            muted: false,
            loop: true,
          }),
          isPortrait:
            /instagram\.com\/(?:reel|reels|p|tv)\/|youtube\.com\/shorts\//i.test(
              activeMedia.url || ''
            ) ||
            Boolean(
              parseVideoEmbed(activeVideoSource).isPortrait
            ),
        }
      : null;

  return (
    <div className="bg-white">
      {/* ===== SECTION 1: SEEN IN EVERYDAY CARRY (HORIZONTAL REELS STRIP) ===== */}
      {socialMedia.length > 0 && (
        <section className="bg-surface-soft border-t border-[#e8ece6] py-10 md:py-16 overflow-hidden">
          <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-9">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5 md:mb-7">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-forest font-semibold mb-1.5">
                  COMMUNITY & SOCIAL
                </p>
                <h2 className="font-serif text-[32px] sm:text-[42px] leading-[1.02] text-[#111311]">
                  Seen in everyday carry
                </h2>
              </div>
              <p className="text-xs text-[#6b6e6a] max-w-xs hidden sm:block">
                Real shots, reels, and videos featuring {product.name}.
              </p>
            </div>
          </div>

          <div className="mx-auto max-w-[1400px] pl-4 sm:pl-6 lg:pl-9">
            <div className="flex gap-3 sm:gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory pr-4 sm:pr-6 lg:pr-9 pb-1">
              {socialMedia.map((item) => {
                const isVideo = item.type === 'video';
                const streamFailed = Boolean(failedStreams[item._id]);
                const playSource = streamFailed
                  ? item.url
                  : item.streamUrl || item.url;
                const previewInfo = isVideo
                  ? parseVideoEmbed(playSource, { autoplay: true, muted: true, loop: true })
                  : null;
                const thumbUrl =
                  item.thumbnail ||
                  (isVideo ? previewInfo?.thumbnail : item.url) ||
                  '/uploads/brand-showcase.webp';
                const isOpenInModal = activeMedia?._id === item._id;

                return (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => setActiveMedia(item)}
                    className="group relative w-[36vw] min-w-[132px] max-w-[185px] sm:w-[195px] sm:max-w-none lg:w-[232px] aspect-[9/14] shrink-0 snap-start rounded-[16px] overflow-hidden bg-forest text-left shadow-sm"
                  >
                    {/* Live silent autoplay + loop preview inside the card */}
                    {isVideo && previewInfo?.kind === 'native' ? (
                      <video
                        key={previewInfo.src}
                        src={previewInfo.src}
                        autoPlay={!isOpenInModal}
                        muted
                        loop
                        playsInline
                        preload="auto"
                        poster={item.thumbnail || undefined}
                        onError={() => {
                          if (item.streamUrl && item.url && item.streamUrl !== item.url) {
                            setFailedStreams((prev) => ({ ...prev, [item._id]: true }));
                          }
                        }}
                        ref={(el) => {
                          if (!el) return;
                          el.muted = true;
                          el.loop = true;
                          if (isOpenInModal) {
                            el.pause();
                          } else {
                            el.play().catch(() => {});
                          }
                        }}
                        className="w-full h-full object-cover pointer-events-none"
                      />
                    ) : isVideo && previewInfo?.kind === 'iframe' ? (
                      <div className="absolute inset-0 overflow-hidden bg-black pointer-events-none">
                        <iframe
                          src={previewInfo.src}
                          title={item.caption || 'Video preview'}
                          allow="autoplay; encrypted-media; picture-in-picture"
                          tabIndex={-1}
                          className="w-full h-full border-0 scale-[1.35] origin-center pointer-events-none"
                        />
                      </div>
                    ) : isVideo && previewInfo?.kind === 'instagram' ? (
                      <div className="absolute inset-0 overflow-hidden bg-[#101813] pointer-events-none">
                        <iframe
                          src={previewInfo.src}
                          title={item.caption || 'Instagram Reel'}
                          scrolling="no"
                          tabIndex={-1}
                          className="absolute left-1/2 -translate-x-1/2 -top-[14%] w-[132%] h-[146%] border-0 pointer-events-none"
                        />
                      </div>
                    ) : (
                      <img
                        src={thumbUrl}
                        alt={item.caption || item.authorHandle}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/15 pointer-events-none" />

                    {/* Platform pill top-left */}
                    <span className="glass-pill absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[9px] font-medium text-white inline-flex items-center gap-1 pointer-events-none">
                      {item.platform === 'YouTube' ? (
                        <Youtube className="w-2.5 h-2.5" />
                      ) : item.platform === 'Instagram' ? (
                        <Instagram className="w-2.5 h-2.5" />
                      ) : (
                        <Camera className="w-2.5 h-2.5" />
                      )}
                      {item.platform}
                    </span>

                    {/* Sound-off badge for auto-playing videos; tap opens with sound */}
                    {isVideo && (previewInfo?.kind === 'native' || previewInfo?.kind === 'iframe') && (
                      <span className="glass-pill absolute top-2.5 right-2.5 p-1.5 rounded-full text-white inline-flex items-center justify-center pointer-events-none">
                        <VolumeX className="w-3 h-3" />
                      </span>
                    )}

                    {/* Play badge only for non-autoplaying link/instagram fallback */}
                    {isVideo && previewInfo?.kind !== 'native' && previewInfo?.kind !== 'iframe' && (
                      <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-limepill text-forest flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110 pointer-events-none">
                        <Play className="w-4 h-4 fill-forest ml-0.5" />
                      </span>
                    )}

                    {/* Bottom handle & short caption */}
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 text-white pointer-events-none">
                      <p className="text-[10.5px] font-semibold text-limepill truncate">
                        {item.authorHandle}
                      </p>
                      {item.caption && (
                        <p className="text-[10px] text-white/90 line-clamp-1 mt-0.5 leading-snug">
                          {item.caption}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ===== SECTION 2: CUSTOMER REVIEWS (CLASSIC FOREST CARD ON DESKTOP, COMPACT ON MOBILE) ===== */}
      <section
        id="reviews"
        className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-9 py-10 md:py-16 lg:py-20 border-t border-[#e8ece6]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
          {/* Desktop Left Rating Summary Card (Classic Icon Forest Style) */}
          <div className="hidden lg:block lg:col-span-4 rounded-[22px] bg-forest text-white p-8 lg:sticky lg:top-[104px]">
            <p className="text-[10.5px] uppercase tracking-[0.2em] text-limepill font-medium">
              Verified Reviews
            </p>
            <div className="mt-4 flex items-end gap-3">
              <span className="font-serif text-[64px] leading-none tracking-[-0.02em]">
                {Number(average || 0).toFixed(1)}
              </span>
              <div className="pb-2">
                <div className="flex items-center gap-0.5 mb-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={`w-3.5 h-3.5 ${
                        n <= Math.round(average || 5)
                          ? 'fill-limepill stroke-limepill'
                          : 'stroke-white/30'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs text-white/70">
                  Based on {total} {total === 1 ? 'review' : 'reviews'}
                </p>
              </div>
            </div>

            {/* Breakdown Bars */}
            <div className="mt-6 space-y-2.5">
              {(breakdown.length > 0
                ? breakdown
                : [5, 4, 3, 2, 1].map((star) => ({ star, count: 0, percent: 0 }))
              ).map((row) => (
                <button
                  key={row.star}
                  type="button"
                  onClick={() =>
                    setStarFilter(starFilter === row.star ? 0 : row.star)
                  }
                  className="w-full flex items-center gap-3 text-xs group"
                >
                  <span className="w-6 text-left text-white/80 group-hover:text-limepill font-medium tabular-nums">
                    {row.star}★
                  </span>
                  <span className="flex-1 h-1.5 rounded-full bg-white/15 overflow-hidden">
                    <span
                      className="block h-full bg-limepill rounded-full transition-all duration-500"
                      style={{ width: `${row.percent}%` }}
                    />
                  </span>
                  <span className="w-8 text-right text-white/60 tabular-nums">
                    {row.count}
                  </span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="mt-7 w-full h-11 rounded-full bg-limepill hover:bg-limepill-hover text-[#111311] text-[13px] font-semibold transition-colors"
            >
              Write a review
            </button>
          </div>

          {/* Right Column (Desktop) / Full Column (Mobile) */}
          <div className="lg:col-span-8 space-y-5 lg:space-y-6">
            {/* Header Row */}
            <div className="flex flex-col sm:flex-row sm:items-end lg:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-[32px] sm:text-[42px] leading-[1.02] text-[#111311]">
                  What owners say
                </h2>
                {/* Mobile-only compact rating row */}
                <div className="mt-2.5 flex items-center gap-2.5 lg:hidden">
                  <Stars rating={average || 5} size="md" />
                  <span className="text-[17px] font-bold text-[#111311] tabular-nums">
                    {Number(average || 0).toFixed(1)}
                  </span>
                  <span className="text-[13px] text-[#6b726a]">
                    ({total} {total === 1 ? 'review' : 'reviews'})
                  </span>
                </div>
              </div>

              {/* Mobile-only Action Row: Write a review + Filter icon button */}
              <div className="flex items-center justify-between sm:justify-end gap-2.5 lg:hidden">
                <button
                  type="button"
                  onClick={() => setShowForm(true)}
                  className="flex-1 sm:flex-none h-11 px-7 rounded-full border border-[#123123] bg-white hover:bg-forest hover:text-white text-[#123123] text-[13px] font-semibold transition-colors"
                >
                  Write a review
                </button>
                <button
                  type="button"
                  onClick={() => setShowFilters((v) => !v)}
                  aria-label="Filter reviews"
                  aria-expanded={showFilters}
                  className={`w-11 h-11 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                    showFilters || starFilter !== 0
                      ? 'border-forest bg-forest text-limepill'
                      : 'border-[#cfd6cd] bg-white hover:border-forest text-[#123123]'
                  }`}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                </button>
              </div>

              {/* Desktop inline filter tabs */}
              <div className="hidden lg:flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {[
                  { val: 0, label: 'All' },
                  ...(allReviewMedia.length > 0
                    ? [{ val: 'media', label: `Media (${allReviewMedia.length})` }]
                    : []),
                  { val: 5, label: '5 Stars' },
                  { val: 4, label: '4 Stars' },
                  { val: 3, label: '3 Stars' },
                ].map((opt) => (
                  <button
                    key={String(opt.val)}
                    type="button"
                    onClick={() => setStarFilter(opt.val)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                      starFilter === opt.val
                        ? 'bg-forest text-white'
                        : 'bg-surface-card text-[#4d534c] hover:bg-sage-wash'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Mobile Expandable Filter Chips */}
            {showFilters && (
              <div className="flex lg:hidden items-center gap-2 overflow-x-auto no-scrollbar pb-1 animate-fade-up">
                {[
                  { val: 0, label: 'All' },
                  { val: 'media', label: `Photos & Video (${allReviewMedia.length})` },
                  { val: 5, label: '5 Stars' },
                  { val: 4, label: '4 Stars' },
                  { val: 3, label: '3 Stars' },
                ].map((opt) => (
                  <button
                    key={String(opt.val)}
                    type="button"
                    onClick={() => setStarFilter(opt.val)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                      starFilter === opt.val
                        ? 'bg-forest text-white'
                        : 'bg-surface-card text-[#4d534c] hover:bg-sage-wash'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}

          {/* Aggregated Customer Photos & Short Videos Strip */}
          {allReviewMedia.length > 0 && (
            <div className="flex gap-2.5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
              {allReviewMedia.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveMedia(m)}
                  className="relative w-[84px] h-[84px] sm:w-[96px] sm:h-[96px] rounded-[14px] overflow-hidden bg-surface-card border border-[#e3e7e0] shrink-0 snap-start"
                >
                  {m.type === 'video' ? (
                    <>
                      <video
                        src={m.url}
                        autoPlay
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-cover pointer-events-none"
                      />
                      <span className="absolute bottom-1.5 right-1.5 w-5 h-5 rounded-full bg-limepill text-forest flex items-center justify-center shadow">
                        <Play className="w-2.5 h-2.5 fill-forest ml-0.5" />
                      </span>
                    </>
                  ) : (
                    <img
                      src={m.url}
                      alt={m.caption || 'Customer review photo'}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  )}
                </button>
              ))}
            </div>
          )}

          {formMsg.text && (
            <div
              className={`px-4 py-3 rounded-xl text-xs font-medium ${
                formMsg.type === 'err'
                  ? 'bg-badge-sale/10 text-badge-sale'
                  : 'bg-sage-wash text-forest'
              }`}
            >
              {formMsg.text}
            </div>
          )}

          {/* Review Cards */}
          {visibleReviews.length === 0 ? (
            <div className="rounded-[18px] bg-surface-soft border border-surface-border p-10 text-center">
              <p className="font-serif text-[26px] text-[#111311] mb-1">
                No reviews yet for this filter
              </p>
              <p className="text-xs text-[#6b6e6a]">
                Be the first to share how this performs in daily carry.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
              {visibleReviews.map((review) => {
                const leadVideo = review.videos?.[0];
                const leadPhoto = review.photos?.[0];
                const hasLeadMedia = Boolean(leadVideo || leadPhoto);
                const extraPhotos = leadVideo
                  ? review.photos || []
                  : (review.photos || []).slice(1);

                return (
                  <article
                    key={review._id}
                    className="rounded-[16px] bg-surface-card p-4 sm:p-5 flex flex-col gap-3"
                  >
                    {/* Top Row: Author left, Stars right */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-[14px] font-semibold text-[#111311] truncate">
                          {review.authorName}
                        </span>
                        {review.verified && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-forest shrink-0" />
                        )}
                      </div>
                      <Stars rating={review.rating} size="sm" />
                    </div>

                    {/* Main Row: optional media thumbnail left + comment right */}
                    <div className="flex items-start gap-3">
                      {hasLeadMedia && (
                        <button
                          type="button"
                          onClick={() =>
                            setActiveMedia(
                              leadVideo
                                ? {
                                    type: 'video',
                                    url: leadVideo,
                                    caption: review.title || review.comment,
                                    authorHandle: review.authorName,
                                  }
                                : {
                                    type: 'image',
                                    url: leadPhoto,
                                    caption: review.title || review.comment,
                                    authorHandle: review.authorName,
                                  }
                            )
                          }
                          aria-label={leadVideo ? 'Play review video' : 'Open review photo'}
                          className="relative w-[64px] h-[64px] rounded-[12px] overflow-hidden bg-white border border-surface-border shrink-0"
                        >
                          {leadVideo ? (
                            <>
                              <video
                                src={leadVideo}
                                autoPlay
                                muted
                                loop
                                playsInline
                                preload="metadata"
                                className="w-full h-full object-cover pointer-events-none"
                              />
                              <span className="absolute bottom-1 right-1 w-4.5 h-4.5 rounded-full bg-limepill text-forest flex items-center justify-center shadow">
                                <Play className="w-2.5 h-2.5 fill-forest ml-0.5" />
                              </span>
                            </>
                          ) : (
                            <img
                              src={leadPhoto}
                              alt="Review photo"
                              loading="lazy"
                              className="w-full h-full object-cover"
                            />
                          )}
                        </button>
                      )}

                      <div className="min-w-0 flex-1">
                        {review.title && (
                          <h3 className="text-[13.5px] font-semibold text-[#111311] mb-0.5 leading-snug">
                            {review.title}
                          </h3>
                        )}
                        <p className="text-[13px] leading-relaxed text-[#464c45]">
                          {review.comment}
                        </p>
                      </div>
                    </div>

                    {/* Any extra thumbnails if >1 attached */}
                    {extraPhotos.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {extraPhotos.map((photo, idx) => (
                          <button
                            key={`${photo}-${idx}`}
                            type="button"
                            onClick={() =>
                              setActiveMedia({
                                type: 'image',
                                url: photo,
                                caption: review.title || review.comment,
                                authorHandle: review.authorName,
                              })
                            }
                            className="w-12 h-12 rounded-lg overflow-hidden bg-white border border-surface-border"
                          >
                            <img
                              src={photo}
                              alt="Review photo"
                              loading="lazy"
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Subtle metadata footer */}
                    <div className="pt-2.5 border-t border-[#e2e5e0] flex items-center justify-between gap-2 text-[11px] text-[#757d74]">
                      <span className="truncate">{review.deviceModel}</span>
                      <span className="shrink-0">{formatDate(review.createdAt)}</span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
          </div>
        </div>
      </section>

      {/* Write a Review Modal */}
      {showForm && (
        <div
          className="fixed inset-0 z-[95] flex items-end sm:items-center justify-center p-0 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Write a review"
        >
          <div
            className="absolute inset-0 bg-[#0b1a12]/60 backdrop-blur-[3px]"
            onClick={() => setShowForm(false)}
          />
          <div className="relative w-full sm:max-w-lg max-h-[92vh] bg-white rounded-t-[24px] sm:rounded-[24px] shadow-2xl overflow-hidden flex flex-col animate-modal-in pb-safe sm:pb-0">
            <div className="px-6 py-5 border-b border-[#edf0eb] flex items-start justify-between gap-4 shrink-0">
              <div>
                <p className="text-[10.5px] uppercase tracking-[0.18em] text-forest font-semibold">
                  {product.name}
                </p>
                <h3 className="font-serif text-[30px] leading-none text-[#111311] mt-1">
                  Write a review
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="Close review dialog"
                className="w-8 h-8 rounded-full bg-surface-card hover:bg-sage-wash flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="p-6 space-y-4 overflow-y-auto">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#4a534a]">Your rating</span>
                <Stars
                  rating={form.rating}
                  size="md"
                  interactive
                  onPick={(r) => setForm((f) => ({ ...f, rating: r }))}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  value={form.authorName}
                  onChange={(e) => setForm((f) => ({ ...f, authorName: e.target.value }))}
                  placeholder="Your name *"
                  className="h-11 px-4 rounded-xl border border-[#d6ddd4] bg-white text-sm focus:outline-none focus:border-forest"
                />
                <input
                  value={form.deviceModel}
                  onChange={(e) => setForm((f) => ({ ...f, deviceModel: e.target.value }))}
                  placeholder="Phone model"
                  className="h-11 px-4 rounded-xl border border-[#d6ddd4] bg-white text-sm focus:outline-none focus:border-forest"
                />
              </div>

              <input
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Headline (e.g. Best matte grip I've owned)"
                className="w-full h-11 px-4 rounded-xl border border-[#d6ddd4] bg-white text-sm focus:outline-none focus:border-forest"
              />

              <textarea
                required
                rows={3}
                value={form.comment}
                onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
                placeholder="Tell others about grip, drop protection, and MagSafe strength... *"
                className="w-full p-4 rounded-xl border border-[#d6ddd4] bg-white text-sm focus:outline-none focus:border-forest"
              />

              {/* Photo & Short Video Upload (Camera First, Gallery Also Available) */}
              <div className="rounded-2xl bg-surface-soft border border-[#e2e7df] p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-forest">
                    Add Photo or Video (Optional)
                  </span>
                  <span className="text-[10.5px] text-[#6d766c]">
                    {reviewPhotos.length}/{MAX_REVIEW_PHOTOS} photos · {reviewVideos.length}/{MAX_REVIEW_VIDEOS} video (5s)
                  </span>
                </div>

                {/* Hidden native pickers — Camera first + Gallery */}
                <input
                  ref={cameraPhotoRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={(e) => {
                    handleReviewFiles(e.target.files);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
                <input
                  ref={cameraVideoRef}
                  type="file"
                  accept="video/*"
                  capture="environment"
                  onChange={(e) => {
                    handleReviewFiles(e.target.files);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
                <input
                  ref={galleryRef}
                  type="file"
                  accept="image/*,video/*"
                  multiple
                  onChange={(e) => {
                    handleReviewFiles(e.target.files);
                    e.target.value = '';
                  }}
                  className="hidden"
                />

                <div className="flex flex-wrap gap-2">
                  {/* Primary suggested actions: Camera */}
                  <button
                    type="button"
                    disabled={Boolean(mediaBusy) || reviewPhotos.length >= MAX_REVIEW_PHOTOS}
                    onClick={() => cameraPhotoRef.current?.click()}
                    className="h-9 px-3.5 rounded-full bg-forest hover:bg-forest-light text-white text-[11.5px] font-medium inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    Camera Photo
                  </button>
                  <button
                    type="button"
                    disabled={Boolean(mediaBusy) || reviewVideos.length >= MAX_REVIEW_VIDEOS}
                    onClick={() => cameraVideoRef.current?.click()}
                    className="h-9 px-3.5 rounded-full bg-forest hover:bg-forest-light text-white text-[11.5px] font-medium inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
                  >
                    <Video className="w-3.5 h-3.5" />
                    Record 5s Video
                  </button>
                  {/* Secondary action: Gallery */}
                  <button
                    type="button"
                    disabled={
                      Boolean(mediaBusy) ||
                      (reviewPhotos.length >= MAX_REVIEW_PHOTOS &&
                        reviewVideos.length >= MAX_REVIEW_VIDEOS)
                    }
                    onClick={() => galleryRef.current?.click()}
                    className="h-9 px-3.5 rounded-full bg-white border border-[#cdd5ca] hover:border-forest text-forest text-[11.5px] font-medium inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
                  >
                    <ImagePlus className="w-3.5 h-3.5" />
                    Gallery
                  </button>
                </div>

                <p className="text-[10.5px] text-[#747e73] leading-snug">
                  Photos auto-convert to WebP · Videos max 5 seconds and compressed automatically.
                </p>

                {mediaBusy && (
                  <p className="text-[11px] font-medium text-forest inline-flex items-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    {mediaBusy}
                  </p>
                )}

                {mediaErr && (
                  <p className="text-[11px] font-medium text-badge-sale">{mediaErr}</p>
                )}

                {(reviewPhotos.length > 0 || reviewVideos.length > 0) && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {reviewPhotos.map((p, idx) => (
                      <div
                        key={`${p.url}-${idx}`}
                        className="relative w-16 h-16 rounded-xl overflow-hidden border border-[#d6ddd4] bg-white"
                      >
                        <img
                          src={p.url}
                          alt="Uploaded review photo"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-0.5 left-0.5 px-1 py-0.2 rounded bg-black/65 text-[8px] font-semibold text-white">
                          WEBP
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setReviewPhotos((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label="Remove photo"
                          className="absolute top-0.5 right-0.5 w-4.5 h-4.5 rounded-full bg-black/70 text-white flex items-center justify-center"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    ))}

                    {reviewVideos.map((v, idx) => (
                      <div
                        key={`${v.url}-${idx}`}
                        className="relative w-16 h-16 rounded-xl overflow-hidden border border-[#d6ddd4] bg-forest"
                      >
                        <video
                          src={v.url}
                          muted
                          loop
                          autoPlay
                          playsInline
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-0.5 left-0.5 px-1 py-0.2 rounded bg-limepill text-[8px] font-bold text-forest">
                          {v.duration ? `${v.duration}s` : 'MP4'}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setReviewVideos((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label="Remove video"
                          className="absolute top-0.5 right-0.5 w-4.5 h-4.5 rounded-full bg-black/70 text-white flex items-center justify-center"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {formMsg.text && formMsg.type === 'err' && (
                <div
                  role="alert"
                  className="flex items-start gap-2 px-3.5 py-2.5 rounded-xl bg-[#b94a3e]/10 border border-[#b94a3e]/25 text-[#9c372d] text-xs font-medium"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{formMsg.text}</span>
                </div>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setFormMsg({ type: '', text: '' });
                  }}
                  className="px-5 py-2.5 rounded-full border border-[#d6ddd4] bg-white text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || Boolean(mediaBusy)}
                  className="px-6 py-2.5 rounded-full bg-forest hover:bg-forest-light text-white text-xs font-medium disabled:opacity-60"
                >
                  {submitting ? 'Posting...' : 'Post review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox Viewer for Photos & Embedded Videos */}
      {activeMedia && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="absolute inset-0 bg-[#08150e]/80 backdrop-blur-sm"
            onClick={() => setActiveMedia(null)}
          />
          <div
            className={`relative w-full bg-[#102419] text-white rounded-[22px] overflow-hidden shadow-2xl animate-modal-in ${
              activeVideoInfo?.isPortrait ? 'max-w-[400px]' : 'max-w-2xl'
            }`}
          >
            <button
              type="button"
              onClick={() => setActiveMedia(null)}
              aria-label="Close media"
              className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 text-white flex items-center justify-center transition-colors"
            >
              <X className="w-4.5 h-4.5" />
            </button>

            <div
              className={`bg-black flex items-center justify-center ${
                activeVideoInfo?.isPortrait
                  ? 'h-[72vh] max-h-[680px] w-full'
                  : 'aspect-[16/10] sm:aspect-[16/9] w-full'
              }`}
            >
              {activeMedia.type === 'video' ? (
                activeVideoInfo?.kind === 'native' ? (
                  <video
                    key={activeVideoInfo.src}
                    src={activeVideoInfo.src}
                    controls
                    autoPlay
                    loop
                    playsInline
                    onError={() => {
                      if (
                        activeMedia?._id &&
                        activeMedia.streamUrl &&
                        activeMedia.url &&
                        activeMedia.streamUrl !== activeMedia.url
                      ) {
                        setFailedStreams((prev) => ({
                          ...prev,
                          [activeMedia._id]: true,
                        }));
                      }
                    }}
                    ref={(el) => {
                      if (!el) return;
                      el.muted = false;
                      el.loop = true;
                      el.play().catch(() => {});
                    }}
                    className="w-full h-full object-contain"
                  />
                ) : activeVideoInfo?.kind === 'iframe' || activeVideoInfo?.kind === 'instagram' ? (
                  <iframe
                    src={activeVideoInfo.src}
                    title={activeMedia.caption || 'Video'}
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                    className="w-full h-full border-0 bg-white"
                  />
                ) : (
                  <a
                    href={activeMedia.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-limepill text-forest text-sm font-semibold"
                  >
                    Open on Instagram
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )
              ) : (
                <img
                  src={activeMedia.url}
                  alt={activeMedia.caption || 'Community photo'}
                  className="w-full h-full object-contain"
                />
              )}
            </div>

            <div className="px-5 py-3.5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-limepill inline-flex items-center gap-1.5">
                  {activeMedia.type === 'video' && <Volume2 className="w-3.5 h-3.5" />}
                  {activeMedia.authorHandle}
                </p>
                {activeMedia.caption && (
                  <p className="text-xs text-white/85 mt-0.5 truncate">
                    {activeMedia.caption}
                  </p>
                )}
              </div>
              {activeMedia.type === 'video' && (
                <a
                  href={activeMedia.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-white/75 hover:text-limepill inline-flex items-center gap-1 shrink-0"
                >
                  Open Link
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
